import { NextResponse } from 'next/server';

const EXTERNAL_API = 'http://25.14.108.206:8000/search-vibe';

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query') || '';

    const url = `${EXTERNAL_API}?query=${encodeURIComponent(query)}`;

    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!resp.ok) {
      console.error('External API error:', resp.status, resp.statusText);
      return NextResponse.json({ error: 'External API error' }, { status: resp.status });
    }

    const data = await resp.json();

    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error('proxy error', err);
    return NextResponse.json({ error: 'proxy failure' }, { status: 500 });
  }
}