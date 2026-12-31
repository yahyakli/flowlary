import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/db/mongoose";
import { Expense } from "@/lib/db/models/Expense";
import { LedgerEntry } from "@/lib/db/models/LedgerEntry";
import { deleteLedgerEntry, editLedgerEntry } from "@/lib/ledger/corrections";
import { expenseSchema } from "@/lib/validations/expense.schema";
import { ZodError } from "zod";

function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function validationErrorResponse(details: unknown) {
  return NextResponse.json({ error: "Validation failed", details }, { status: 400 });
}

function notFoundResponse() {
  return NextResponse.json({ error: "Expense not found" }, { status: 404 });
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

    if (!mongoose.isValidObjectId(id)) {
      return notFoundResponse();
    }

    await connectDB();
    const expense = await Expense.findOne({ _id: id, userId: session.user.id }).lean();

    if (!expense) {
      return notFoundResponse();
    }

    return NextResponse.json({ expense });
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

    if (!mongoose.isValidObjectId(id)) {
      return notFoundResponse();
    }

    const body = await req.json();
    const validatedData = expenseSchema.partial().parse(body);

    const updatePayload: Record<string, unknown> = {
      ...validatedData,
    };

    if (validatedData.description) {
      updatePayload.title = validatedData.description;
    }

    if (validatedData.date) {
      updatePayload.month = validatedData.date.getUTCMonth() + 1;
      updatePayload.year = validatedData.date.getUTCFullYear();
    }

    await connectDB();

    const currentExpense = await Expense.findOne({ _id: id, userId: session.user.id }).lean();
    if (!currentExpense) {
      return notFoundResponse();
    }

    const ledgerEntry = await LedgerEntry.findOne({
      userId: session.user.id,
      sourceRefId: currentExpense._id,
      type: "expense",
    }).sort({ createdAt: -1 }).lean();

    if (!ledgerEntry) {
      return NextResponse.json(
        { error: "This expense has no linked ledger entry and cannot be edited safely." },
        { status: 409 }
      );
    }

    await editLedgerEntry(new mongoose.Types.ObjectId(session.user.id), ledgerEntry._id, {
      date: validatedData.date ?? currentExpense.date,
      type: "expense",
      category: validatedData.category ?? currentExpense.category,
      amountOut: validatedData.amount ?? currentExpense.amount,
      amountIn: 0,
      note: validatedData.notes ?? currentExpense.notes ?? currentExpense.description,
      sourceRefId: currentExpense._id,
    });

    const expense = await Expense.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      { $set: updatePayload },
      { new: true }
    ).lean();

    if (!expense) {
      return notFoundResponse();
    }

    return NextResponse.json({ expense });
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error.issues);
    }
    return serverErrorResponse(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id) {
      return unauthorizedResponse();
    }

    if (!mongoose.isValidObjectId(id)) {
      return notFoundResponse();
    }

    await connectDB();

    const expense = await Expense.findOne({ _id: id, userId: session.user.id }).lean();
    if (!expense) {
      return notFoundResponse();
    }

    const ledgerEntry = await LedgerEntry.findOne({
      userId: session.user.id,
      sourceRefId: expense._id,
      type: "expense",
    }).sort({ createdAt: -1 }).lean();

    if (!ledgerEntry) {
      return NextResponse.json(
        { error: "This expense has no linked ledger entry and cannot be deleted safely." },
        { status: 409 }
      );
    }

    await deleteLedgerEntry(new mongoose.Types.ObjectId(session.user.id), ledgerEntry._id);
    await Expense.deleteOne({ _id: id, userId: session.user.id });

    return NextResponse.json({ message: "Expense deleted successfully" });
  } catch (error) {
    return serverErrorResponse(error);
  }
}
