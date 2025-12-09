import { NextResponse } from "next/server";
import { sql } from "@vercel/postgres";

export async function GET() {
  try {
    const { rows } = await sql`
      SELECT 
        id,
        title,
        description,
        reason,
        price,
        img_src,
        link,
        source,
        publication_date,
      FROM deals
      ORDER BY publication_date DESC;
    `;

    return NextResponse.json(rows);
  } catch (error) {
    console.error("DB ERROR in /api/getDeals:", error);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}
