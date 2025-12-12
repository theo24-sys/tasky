/**
 * POST /api/admin/seed-test-accounts
 * Create test admin and user accounts for development/testing
 * SECURITY: This should be protected in production
 */

import sql from "@/app/api/utils/sql";
import { hashPassword } from "@/app/api/utils/admin-auth";
import { formatPhoneNumber } from "@/app/api/utils/phone-auth";

export async function POST(request) {
  try {
    const { setupToken } = await request.json();

    // Verify setup token
    if (setupToken !== process.env.ADMIN_SETUP_TOKEN) {
      return Response.json({ error: "Invalid setup token" }, { status: 401 });
    }

    const results = {
      admins: [],
      users: [],
      errors: [],
    };

    // Admin test accounts
    const adminAccounts = [
      {
        phone: "0714042946",
        fullName: "Super Admin",
        password: "admin123",
        role: "super_admin",
      },
      {
        phone: "0712345678",
        fullName: "Admin Moderator",
        password: "admin123",
        role: "moderator",
      },
    ];

    // User test accounts
    const userAccounts = [
      {
        phone: "0798765432",
        fullName: "Test User One",
        password: "user123",
      },
      {
        phone: "0711223344",
        fullName: "Test User Two",
        password: "user123",
      },
    ];

    // Create admin accounts
    for (const account of adminAccounts) {
      try {
        const formattedPhone = formatPhoneNumber(account.phone);
        const passwordHash = await hashPassword(account.password);

        // Check if admin already exists
        const existing = await sql`
          SELECT id FROM admin_users WHERE phone_number = ${formattedPhone}
        `;

        if (existing.length > 0) {
          // Update existing admin
          await sql`
            UPDATE admin_users
            SET 
              password_hash = ${passwordHash},
              full_name = ${account.fullName},
              admin_role = ${account.role},
              is_active = true,
              is_verified = true,
              updated_at = CURRENT_TIMESTAMP
            WHERE phone_number = ${formattedPhone}
          `;

          results.admins.push({
            phone: formattedPhone,
            status: "updated",
            name: account.fullName,
            role: account.role,
          });
        } else {
          // Create new admin
          const result = await sql`
            INSERT INTO admin_users (
              phone_number,
              full_name,
              password_hash,
              admin_role,
              is_active,
              is_verified,
              created_at,
              updated_at
            ) VALUES (
              ${formattedPhone},
              ${account.fullName},
              ${passwordHash},
              ${account.role},
              true,
              true,
              CURRENT_TIMESTAMP,
              CURRENT_TIMESTAMP
            )
            RETURNING id
          `;

          results.admins.push({
            phone: formattedPhone,
            status: "created",
            name: account.fullName,
            role: account.role,
            id: result[0].id,
          });
        }
      } catch (err) {
        console.error(`Error creating admin ${account.phone}:`, err);
        results.errors.push({
          type: "admin",
          phone: account.phone,
          error: err.message,
        });
      }
    }

    // Create user accounts
    for (const account of userAccounts) {
      try {
        const formattedPhone = formatPhoneNumber(account.phone);
        const passwordHash = await hashPassword(account.password);

        // Generate referral code
        const referralCode = `REF${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        // Check if user already exists
        const existing = await sql`
          SELECT id FROM users WHERE phone_number = ${formattedPhone}
        `;

        if (existing.length > 0) {
          // Update existing user
          await sql`
            UPDATE users
            SET 
              password_hash = ${passwordHash},
              full_name = ${account.fullName},
              is_verified = true,
              is_active = true,
              updated_at = CURRENT_TIMESTAMP
            WHERE phone_number = ${formattedPhone}
          `;

          results.users.push({
            phone: formattedPhone,
            status: "updated",
            name: account.fullName,
          });
        } else {
          // Create new user
          const result = await sql`
            INSERT INTO users (
              phone_number,
              full_name,
              password_hash,
              referral_code,
              is_verified,
              is_active,
              account_activated,
              main_balance,
              task_earnings,
              referral_bonus,
              pending_earnings,
              total_withdrawn,
              created_at,
              updated_at
            ) VALUES (
              ${formattedPhone},
              ${account.fullName},
              ${passwordHash},
              ${referralCode},
              true,
              true,
              false,
              0,
              0,
              0,
              0,
              0,
              CURRENT_TIMESTAMP,
              CURRENT_TIMESTAMP
            )
            RETURNING id
          `;

          results.users.push({
            phone: formattedPhone,
            status: "created",
            name: account.fullName,
            id: result[0].id,
            referralCode,
          });
        }
      } catch (err) {
        console.error(`Error creating user ${account.phone}:`, err);
        results.errors.push({
          type: "user",
          phone: account.phone,
          error: err.message,
        });
      }
    }

    return Response.json(
      {
        success: true,
        message: "Test accounts seeded successfully",
        results,
        credentials: {
          admins: adminAccounts.map((a) => ({
            phone: a.phone,
            password: a.password,
            role: a.role,
          })),
          users: userAccounts.map((u) => ({
            phone: u.phone,
            password: u.password,
          })),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error seeding test accounts:", error);
    return Response.json(
      { error: error.message || "Failed to seed test accounts" },
      { status: 500 },
    );
  }
}
