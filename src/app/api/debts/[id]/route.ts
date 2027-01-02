import mongoose from "mongoose";
import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/db/mongoose";
import { Debt } from "@/lib/db/models/Debt";
import { debtSchema } from "@/lib/validations/debt.schema";
import { adjustLinkedSpending, reverseLinkedSpending } from "@/lib/ledger/linkedActions";

function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function notFoundResponse() {
  return NextResponse.json({ error: "Debt not found" }, { status: 404 });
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
    const debt = await Debt.findOne({ _id: id, userId: userId }).lean();

    if (!debt) {
      return notFoundResponse();
    }

    return NextResponse.json({ debt });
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

    const body = await req.json();
    if (Object.prototype.hasOwnProperty.call(body, 'currentBalance')) {
      return NextResponse.json(
        {
          error: 'Direct currentBalance updates are not allowed',
          details: 'Use the debt payment endpoint to adjust the current balance.',
        },
        { status: 400 }
      );
    }

    const validatedData = debtSchema.partial().parse(body);

    await connectDB();

    if (!mongoose.isValidObjectId(id)) return notFoundResponse();
    const transaction = await mongoose.startSession();
    let debt: unknown = null;
    let invalidRemaining = false;
    try {
      await transaction.withTransaction(async () => {
        const current = await Debt.findOne({ _id: id, userId: userId }).session(transaction);
        if (!current) return;
        const remaining = validatedData.remainingAmount ?? current.currentBalance;
        if (remaining > (validatedData.totalAmount ?? current.totalAmount)) {
          invalidRemaining = true;
          return;
        }
        await adjustLinkedSpending(new mongoose.Types.ObjectId(userId),
          new mongoose.Types.ObjectId(id), 'debt_payment', current.currentBalance - remaining, transaction);
        Object.assign(current, validatedData);
        current.currentBalance = remaining;
        current.remainingAmount = remaining;
        current.isCompleted = remaining <= 0;
        debt = await current.save({ session: transaction });
      });
    } finally {
      await transaction.endSession();
    }
    if (invalidRemaining) return NextResponse.json({ error: 'Remaining amount cannot exceed the total amount.' }, { status: 400 });

    if (!debt) {
      return notFoundResponse();
    }

    return NextResponse.json({ debt });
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
    let debt: unknown = null;
    try {
      await transaction.withTransaction(async () => {
        const current = await Debt.findOne({ _id: id, userId: userId }).session(transaction);
        if (!current) return;
        await reverseLinkedSpending(new mongoose.Types.ObjectId(userId),
          new mongoose.Types.ObjectId(id), 'debt_payment', transaction);
        await current.deleteOne({ session: transaction });
        debt = current;
      });
    } finally {
      await transaction.endSession();
    }
    if (!debt) {
      return notFoundResponse();
    }

    return NextResponse.json({ message: 'Debt deleted successfully' });
  } catch (error) {
    return serverErrorResponse(error);
  }
}
