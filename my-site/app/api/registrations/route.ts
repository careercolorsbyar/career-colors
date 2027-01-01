
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveRazorpayConfig } from "@/lib/razorpay/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid registration information." },
        { status: 400 }
      );
    }

    const {
      studentName,
      studentEmail,
      studentPhone,
      dateOfBirth,
      educationLevel,
      institution,
      city,
      state,
      guardianName,
      relationship,
      guardianPhone,
      guardianEmail,
      minorConsent,
      packageId,
    } = body;

    const requiredFields = [
      studentName,
      studentEmail,
      studentPhone,
      dateOfBirth,
      educationLevel,
      institution,
      city,
      state,
      guardianName,
      relationship,
      guardianPhone,
      guardianEmail,
    ];

    if (
      requiredFields.some(
        (value) => typeof value !== "string" || !value.trim()
      )
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9]{10}$/;

    if (
      !emailPattern.test(studentEmail.trim()) ||
      !emailPattern.test(guardianEmail.trim()) ||
      !phonePattern.test(studentPhone) ||
      !phonePattern.test(guardianPhone)
    ) {
      return NextResponse.json(
        {
          error:
            "Please enter valid email addresses and 10-digit phone numbers.",
        },
        { status: 400 }
      );
    }

    if (minorConsent !== true) {
      return NextResponse.json(
        { error: "Guardian consent is required." },
        { status: 400 }
      );
    }

    if (typeof packageId !== "string" || !packageId.trim()) {
      return NextResponse.json(
        { error: "Please select a valid package." },
        { status: 400 }
      );
    }

    const normalizedDate = dateOfBirth.trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizedDate)) {
      return NextResponse.json(
        { error: "Please enter a valid date of birth." },
        { status: 400 }
      );
    }

    const [year, month, day] = normalizedDate.split("-").map(Number);
    const dob = new Date(Date.UTC(year, month - 1, day));

    const isValidDate =
      dob.getUTCFullYear() === year &&
      dob.getUTCMonth() === month - 1 &&
      dob.getUTCDate() === day;

    const today = new Date();
    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    if (!isValidDate || normalizedDate > todayString) {
      return NextResponse.json(
        { error: "Please enter a valid date of birth." },
        { status: 400 }
      );
    }

    const registrationRequestId = body.registrationRequestId;

    if (
      typeof registrationRequestId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        registrationRequestId
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid registration request. Please refresh and try again.",
        },
        { status: 400 }
      );
    }

    // Select the server-configured Razorpay mode.
    const razorpayConfig = getActiveRazorpayConfig();

    const supabase = createAdminClient();

    const { data: selectedPackage, error: packageError } = await supabase
      .from("packages")
      .select(
        "id, name, original_price, discount_percentage, final_price, is_active"
      )
      .eq("id", packageId.trim())
      .eq("is_active", true)
      .maybeSingle();

    if (packageError || !selectedPackage) {
      console.error("Package lookup error:", packageError);

      return NextResponse.json(
        {
          error: "Selected package is unavailable. Please choose another.",
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc(
      "create_registration_order",
      {
        p_student_name: studentName.trim(),
        p_student_email: studentEmail.trim().toLowerCase(),
        p_student_phone: studentPhone,
        p_date_of_birth: normalizedDate,
        p_education_level: educationLevel.trim(),
        p_institution: institution.trim(),
        p_city: city.trim(),
        p_state: state.trim(),
        p_guardian_name: guardianName.trim(),
        p_relationship: relationship.trim(),
        p_guardian_phone: guardianPhone,
        p_guardian_email: guardianEmail.trim().toLowerCase(),
        p_package_id: selectedPackage.id,
        p_package_name: selectedPackage.name,
        p_original_price: selectedPackage.original_price,
        p_discount_percentage: selectedPackage.discount_percentage,
        p_final_price: selectedPackage.final_price,
        p_registration_request_id: registrationRequestId,
        p_payment_mode: razorpayConfig.paymentMode,
      }
    );

    if (error) {
      console.error("Registration order error:", error);

      return NextResponse.json(
        { error: "Unable to complete registration. Please try again." },
        { status: 500 }
      );
    }

    if (
      !data ||
      data.success !== true ||
      !data.student_id ||
      !data.order_id ||
      !data.order_reference
    ) {
      console.error("Invalid registration RPC response:", data);

      return NextResponse.json(
        { error: "Unable to complete registration. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: data.reused
          ? "Existing registration retrieved successfully."
          : "Registration and package order created successfully.",
        reused: Boolean(data.reused),
        studentId: data.student_id,
        orderId: data.order_id,
        orderReference: data.order_reference,
        registrationRequestId,
        paymentStatus: "pending",
      },
      { status: data.reused ? 200 : 201 }
    );
  } catch (error) {
    console.error("Registration API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
