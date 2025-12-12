/**
 * POST /api/partners/applications
 * Submit a partnership application
 */

import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      businessName,
      contactPerson,
      email,
      phone,
      partnershipType,
      taskDescription,
      estimatedBudget,
    } = body;

    // Validate required fields
    if (
      !businessName ||
      !contactPerson ||
      !email ||
      !phone ||
      !partnershipType ||
      !taskDescription ||
      !estimatedBudget
    ) {
      return Response.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json({ error: "Invalid email format" }, { status: 400 });
    }

    // Insert partnership application
    const result = await sql`
      INSERT INTO partner_applications (
        business_name,
        contact_person,
        email,
        phone,
        partnership_type,
        task_description,
        estimated_budget,
        status,
        created_at
      ) VALUES (
        ${businessName},
        ${contactPerson},
        ${email},
        ${phone},
        ${partnershipType},
        ${taskDescription},
        ${estimatedBudget},
        'pending',
        CURRENT_TIMESTAMP
      )
      RETURNING id
    `;

    if (result.length === 0) {
      throw new Error("Failed to create partnership application");
    }

    return Response.json(
      {
        success: true,
        message: "Partnership application submitted successfully",
        applicationId: result[0].id,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error submitting partnership application:", error);
    return Response.json(
      { error: error.message || "Failed to submit partnership application" },
      { status: 500 },
    );
  }
}

/**
 * GET /api/partners/applications
 * Get all partnership applications (Admin only)
 */
export async function GET(request) {
  try {
    // Check admin authentication
    const adminPhone = request.headers.get("x-admin-phone");
    if (!adminPhone) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify admin exists
    const adminCheck = await sql`
      SELECT id FROM admin_users 
      WHERE phone_number = ${adminPhone} AND is_active = true
    `;

    if (adminCheck.length === 0) {
      return Response.json(
        { error: "Admin not found or inactive" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all";

    let applications;
    if (status === "all") {
      applications = await sql`
        SELECT 
          id,
          business_name as "businessName",
          contact_person as "contactPerson",
          email,
          phone,
          partnership_type as "partnershipType",
          task_description as "taskDescription",
          estimated_budget as "estimatedBudget",
          status,
          admin_notes as "adminNotes",
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM partner_applications
        ORDER BY created_at DESC
      `;
    } else {
      applications = await sql`
        SELECT 
          id,
          business_name as "businessName",
          contact_person as "contactPerson",
          email,
          phone,
          partnership_type as "partnershipType",
          task_description as "taskDescription",
          estimated_budget as "estimatedBudget",
          status,
          admin_notes as "adminNotes",
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM partner_applications
        WHERE status = ${status}
        ORDER BY created_at DESC
      `;
    }

    return Response.json(
      {
        success: true,
        applications,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching partnership applications:", error);
    return Response.json(
      { error: error.message || "Failed to fetch partnership applications" },
      { status: 500 },
    );
  }
}
