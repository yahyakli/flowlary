import mongoose from "mongoose";
import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/db/mongoose";
import { Goal } from "@/lib/db/models/Goal";
import { goalSchema } from "@/lib/validations/goal.schema";
import { adjustLinkedSpending, reverseLinkedSpending } from "@/lib/ledger/linkedActions";

function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function notFoundResponse() {
  return NextResponse.json({ error: "Goal not found" }, { status: 404 });
}

function validationErrorResponse(details: unknown) {
  return NextResponse.json({ error: "Validation failed", details }, { status: 400 });
}

function serverErrorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "Internal Server Error";
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id) {
      return unauthorizedResponse();
    }
    const userId = session.user.id;

    if (!mongoose.isValidObjectId(id)) {
      return notFoundResponse();
    }

    await connectDB();
    const goal = await Goal.findOne({ _id: id, userId: userId }).lean();

    if (!goal) {
      return notFoundResponse();
    }

    return NextResponse.json(goal);
  } catch (error) {
    return serverErrorResponse(error);
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id) {
      return unauthorizedResponse();
    }
    const userId = session.user.id;

    if (!mongoose.isValidObjectId(id)) {
      return notFoundResponse();
    }

    const body = await req.json();
    const validatedData = goalSchema.partial().parse(body);

    await connectDB();

    const ledgerUserId = new mongoose.Types.ObjectId(userId);
    const transaction = await mongoose.startSession();
    let goal: unknown = null;
    try {
      await transaction.withTransaction(async () => {
        const currentGoal = await Goal.findOne({ _id: id, userId: userId }).session(transaction);
        if (!currentGoal) return;
        if (validatedData.currentSaved !== undefined) {
          await adjustLinkedSpending(ledgerUserId, currentGoal._id as mongoose.Types.ObjectId,
            'goal_contribution', validatedData.currentSaved - currentGoal.currentSaved, transaction);
          currentGoal.savedAmount = validatedData.currentSaved;
        }
        if (validatedData.name !== undefined) currentGoal.title = validatedData.name;
        Object.assign(currentGoal, validatedData);
        currentGoal.isCompleted = currentGoal.currentSaved >= currentGoal.targetAmount;
        goal = await currentGoal.save({ session: transaction });
      });
    } finally {
      await transaction.endSession();
    }

    if (!goal) {
      return notFoundResponse();
    }

    return NextResponse.json(goal);
  } catch (error) {
    if (error instanceof ZodError || (error as any)?.name === 'ZodError') {
      return validationErrorResponse((error as any).issues ?? (error as any).errors);
    }
    return serverErrorResponse(error);
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id) {
      return unauthorizedResponse();
    }
    const userId = session.user.id;

    if (!mongoose.isValidObjectId(id)) {
      return notFoundResponse();
    }

    await connectDB();

    const transaction = await mongoose.startSession();
    let goal: unknown = null;
    try {
      await transaction.withTransaction(async () => {
        const current = await Goal.findOne({ _id: id, userId: userId }).session(transaction);
        if (!current) return;
        await reverseLinkedSpending(new mongoose.Types.ObjectId(userId),
          new mongoose.Types.ObjectId(id), 'goal_contribution', transaction);
        await current.deleteOne({ session: transaction });
        goal = current;
      });
    } finally {
      await transaction.endSession();
    }
    if (!goal) {
      return notFoundResponse();
    }

    return NextResponse.json({ message: "Goal deleted successfully" });
  } catch (error) {
    return serverErrorResponse(error);
  }
}
