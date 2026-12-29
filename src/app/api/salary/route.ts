import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/db/mongoose";
import { Salary } from "@/lib/db/models/Salary";
import { salarySchema } from "@/lib/validations/salary.schema";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const salary = await Salary.findOne({ userId: session.user.id }).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ salary });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = salarySchema.parse(body);

    await connectDB();
    
    // Update existing or create new
    const salary = await Salary.findOneAndUpdate(
      { userId: session.user.id },
      { 
        ...validatedData,
        userId: session.user.id,
        effectiveDate: new Date()
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ salary });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
