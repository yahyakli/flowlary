import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/db/mongoose";
import { Salary } from "@/lib/db/models/Salary";
import { Debt } from "@/lib/db/models/Debt";
import { Goal } from "@/lib/db/models/Goal";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectDB();
    const userId = session.user.id;
    const [salary, debts, goals] = await Promise.all([
      Salary.findOne({ userId }).sort({ createdAt: -1 }).select("amount").lean(),
      Debt.find({ userId, isCompleted: { $ne: true } }).select("monthlyPayment").lean(),
      Goal.find({ userId, isCompleted: { $ne: true } }).select("monthlyContribution").lean(),
    ]);
    return NextResponse.json({
      expectedIncome: salary?.amount ?? 0,
      debtPayments: debts.reduce((sum, debt) => sum + (debt.monthlyPayment ?? 0), 0),
      goalContributions: goals.reduce((sum, goal) => sum + (goal.monthlyContribution ?? 0), 0),
    });
  } catch {
    return NextResponse.json({ error: "Unable to load the monthly plan." }, { status: 500 });
  }
}
