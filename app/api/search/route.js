import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q'); // This is the search term

    try {
        let queryBuilder = supabase
            .from('components')
            .select('*');

        if (query) {
            queryBuilder = queryBuilder.or(`name.ilike.%${query}%,description.ilike.%${query}%`);
        }

        // Filter by Project ID if provided
        const projectId = searchParams.get('projectId');
        if (projectId && projectId !== 'all') {
            queryBuilder = queryBuilder.eq('project_id', projectId);
        }

        const { data, error } = await queryBuilder.limit(50).order('created_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error) {
        console.error('Search API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
