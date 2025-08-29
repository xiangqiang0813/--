import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request: Request) {
  const { player_name, score } = await request.json();

  // Input validation
  if (
    typeof player_name !== 'string' ||
    player_name.trim() === '' ||
    typeof score !== 'number' ||
    !Number.isFinite(score)
  ) {
    return NextResponse.json(
      { success: false, error: 'Invalid input: player_name must be a non-empty string and score must be a valid number.' },
      { status: 400 }
    );
  }

  try {
    await pool.query(
      'INSERT INTO public.player_score (player_name, score) VALUES ($1, $2)',
      [player_name, score]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
