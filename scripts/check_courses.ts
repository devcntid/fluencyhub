import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const sql = neon(process.env.DATABASE_URL!);

async function main() {
  const courses = await sql`
    SELECT 
      c.id, 
      c.title, 
      c.slug, 
      c.tier, 
      c.status,
      c.price,
      (SELECT COUNT(*)::int FROM sections s WHERE s.course_id = c.id) as section_count,
      (SELECT COUNT(*)::int FROM lessons l JOIN sections s ON s.id = l.section_id WHERE s.course_id = c.id) as lesson_count
    FROM courses c 
    WHERE c.deleted_at IS NULL 
    ORDER BY c.id ASC;
  `;
  console.log("COURSES_DATA:" + JSON.stringify(courses));
}

main().catch(console.error);
