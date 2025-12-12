/**
 * Seed Data Script for Earning Platform
 * Run this to populate the database with example data
 *
 * Usage:
 * import { seedDatabase } from '@/app/api/utils/seed-data';
 * await seedDatabase();
 */

import sql from "@/app/api/utils/sql";

export async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");

    // 1. Insert Commission Configuration
    console.log("📊 Inserting commission configurations...");
    await sql`
      INSERT INTO commission_config (min_amount, max_amount, commission_percentage) 
      VALUES (100, 500, 10), (500, 2000, 8), (2000, 999999, 15)
    `;

    // 2. Insert Admin Users
    console.log("👨‍💼 Inserting admin users...");
    await sql`
      INSERT INTO admin_users (phone_number, full_name, admin_role, is_active, is_verified) 
      VALUES 
        ('254712345678', 'John Admin', 'admin', true, true),
        ('254787654321', 'Jane Moderator', 'moderator', true, true),
        ('254712121212', 'Mike Support', 'moderator', true, true)
    `;

    // 3. Insert Sample Users
    console.log("👥 Inserting sample users...");
    await sql`
      INSERT INTO users (phone_number, full_name, main_balance, task_earnings, referral_bonus, is_active, account_activated) 
      VALUES 
        ('254701111111', 'Alice Johnson', 1500.00, 500.00, 200.00, true, true),
        ('254702222222', 'Bob Smith', 2300.00, 800.00, 150.00, true, true),
        ('254703333333', 'Carol White', 5000.00, 2000.00, 500.00, true, true),
        ('254704444444', 'David Brown', 750.00, 250.00, 100.00, true, true),
        ('254705555555', 'Eve Wilson', 3200.00, 1200.00, 300.00, true, true),
        ('254706666666', 'Frank Davis', 0.00, 0.00, 0.00, true, false),
        ('254707777777', 'Grace Lee', 1800.00, 600.00, 250.00, true, true),
        ('254708888888', 'Henry Taylor', 450.00, 200.00, 50.00, true, true),
        ('254709999999', 'Iris Miller', 6000.00, 3000.00, 800.00, true, true),
        ('254710101010', 'Jack Anderson', 2100.00, 900.00, 400.00, true, true)
    `;

    // 4. Insert Referral Relationships
    console.log("🔗 Inserting referral relationships...");
    await sql`
      INSERT INTO referrals (referrer_id, referred_user_id, bonus_amount, bonus_status) 
      VALUES 
        (1, 2, 200.00, 'credited'),
        (1, 4, 150.00, 'credited'),
        (2, 5, 300.00, 'credited'),
        (3, 6, 100.00, 'credited'),
        (1, 8, 75.00, 'credited')
    `;

    // 5. Insert Sample Tasks
    console.log("📋 Inserting sample tasks...");
    await sql`
      INSERT INTO tasks (title, description, task_type, reward_amount, instructions, verification_method, daily_limit) 
      VALUES 
        ('Complete Survey', 'Answer a 5-minute survey about shopping habits', 'survey', 100.00, 'Complete all questions', 'automatic', 5),
        ('Write Product Review', 'Review any product you own', 'review', 150.00, 'Write at least 100 words', 'manual', 3),
        ('Sign Up for Newsletter', 'Join our email newsletter', 'signup', 50.00, 'Enter your email address', 'automatic', 10),
        ('Download Mobile App', 'Download and install our app', 'download', 200.00, 'Keep app installed 7 days', 'automatic', 1),
        ('Social Media Share', 'Share our app on social media', 'other', 75.00, 'Share and provide screenshot', 'manual', 2),
        ('Refer a Friend', 'Invite a friend to join', 'other', 300.00, 'Share referral code', 'automatic', 100),
        ('Daily Login', 'Log in to your account', 'other', 25.00, 'Simply log in daily', 'automatic', 1),
        ('Video Survey', 'Complete a video survey', 'survey', 200.00, 'Record yourself answering', 'manual', 2),
        ('App Usage', 'Use app for 30 minutes', 'other', 60.00, 'Navigate app sections', 'automatic', 1),
        ('Feedback Form', 'Fill out feedback form', 'survey', 80.00, 'Share your experience', 'manual', 5)
    `;

    // 6. Insert Sample Deposits
    console.log("💳 Inserting sample deposits...");
    await sql`
      INSERT INTO deposits (user_id, amount, payment_method, mpesa_reference, status, verified_by_admin_id) 
      VALUES 
        (1, 500.00, 'mpesa', 'SAL123456', 'completed', 1),
        (2, 1000.00, 'mpesa', 'SAL123457', 'completed', 1),
        (3, 2000.00, 'mpesa', 'SAL123458', 'completed', 2),
        (4, 300.00, 'bank', NULL, 'pending', NULL),
        (5, 1500.00, 'mpesa', 'SAL123459', 'completed', 1),
        (7, 800.00, 'mpesa', 'SAL123460', 'pending', NULL),
        (9, 3000.00, 'mpesa', 'SAL123461', 'completed', 1)
    `;

    // 7. Insert Sample Withdrawals
    console.log("💰 Inserting sample withdrawals...");
    await sql`
      INSERT INTO withdrawals (user_id, withdrawal_amount, commission_amount, net_amount, commission_percentage, payment_method, mpesa_phone, status) 
      VALUES 
        (1, 500.00, 50.00, 450.00, 10.00, 'mpesa', '254701111111', 'completed'),
        (2, 1000.00, 80.00, 920.00, 8.00, 'mpesa', '254702222222', 'approved'),
        (3, 2000.00, 300.00, 1700.00, 15.00, 'mpesa', '254703333333', 'pending'),
        (5, 800.00, 64.00, 736.00, 8.00, 'mpesa', '254705555555', 'completed'),
        (9, 3000.00, 450.00, 2550.00, 15.00, 'mpesa', '254709999999', 'completed')
    `;

    // 8. Insert Sample Task Submissions
    console.log("✅ Inserting task submissions...");
    await sql`
      INSERT INTO task_submissions (user_id, task_id, submission_data, status, verified_by_admin_id) 
      VALUES 
        (1, 1, '{"completed": true}'::jsonb, 'completed', 1),
        (2, 1, '{"completed": true}'::jsonb, 'completed', 1),
        (3, 2, '{"review": "Great!"}'::jsonb, 'completed', 2),
        (4, 3, '{"email": "test@email.com"}'::jsonb, 'completed', NULL),
        (5, 4, '{"app_installed": true}'::jsonb, 'completed', NULL)
    `;

    // 9. Insert Bonuses
    console.log("🎁 Inserting bonus records...");
    await sql`
      INSERT INTO bonuses (user_id, bonus_type, bonus_amount, description, status) 
      VALUES 
        (1, 'referral', 200.00, 'Referral bonus', 'credited'),
        (2, 'referral', 150.00, 'Referral bonus', 'credited'),
        (3, 'login', 25.00, 'Daily login bonus', 'credited'),
        (1, 'milestone', 500.00, 'Reached 1000 KSH', 'credited')
    `;

    // 10. Insert System Settings
    console.log("⚙️ Inserting system settings...");
    await sql`
      INSERT INTO system_settings (setting_key, setting_value, setting_type) 
      VALUES 
        ('platform_name', 'Earn Platform Kenya', 'string'),
        ('min_withdrawal', '100', 'number'),
        ('max_withdrawal', '50000', 'number'),
        ('min_deposit', '100', 'number'),
        ('account_activation_required', 'true', 'boolean'),
        ('referral_bonus_percentage', '10', 'number'),
        ('support_email', 'support@earnplatform.ke', 'string')
    `;

    console.log("✨ Database seeding completed successfully!");
    return { success: true, message: "Database seeded with example data" };
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

/**
 * Clear all seed data (for testing)
 */
export async function clearSeedData() {
  try {
    console.log("🗑️ Clearing seed data...");

    await sql`DELETE FROM transaction_logs`;
    await sql`DELETE FROM task_submissions`;
    await sql`DELETE FROM bonuses`;
    await sql`DELETE FROM withdrawals`;
    await sql`DELETE FROM deposits`;
    await sql`DELETE FROM referrals`;
    await sql`DELETE FROM tasks`;
    await sql`DELETE FROM users`;
    await sql`DELETE FROM admin_users`;
    await sql`DELETE FROM commission_config`;
    await sql`DELETE FROM system_settings`;

    console.log("✨ Seed data cleared successfully!");
    return { success: true, message: "Seed data cleared" };
  } catch (error) {
    console.error("❌ Error clearing seed data:", error);
    throw error;
  }
}
