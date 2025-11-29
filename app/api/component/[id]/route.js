import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
    const { id } = await params;

    if (!id) {
        return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    try {
        // Fetch component
        const { data: component, error: compError } = await supabase
            .from('components')
            .select('*')
            .eq('id', id)
            .single();

        if (compError) throw compError;

        // Fetch workflows
        const { data: workflows, error: workError } = await supabase
            .from('workflows')
            .select('*')
            .eq('component_id', id)
            .order('step_number', { ascending: true });

        if (workError) throw workError;

        // Fetch variants
        const { data: variants, error: varError } = await supabase
            .from('variants')
            .select('*')
            .eq('component_id', id);

        if (varError) throw varError;

        // Fetch tags
        const { data: tags, error: tagError } = await supabase
            .from('tags')
            .select('*')
            .eq('component_id', id);

        if (tagError) throw tagError;

        // Construct response object similar to generation format
        const response = {
            ...component,
            workflow: workflows.map(w => w.content),
            backend_express: variants.find(v => v.type === 'backend_express')?.code,
            backend_next_api: variants.find(v => v.type === 'backend_next_api')?.code,
            frontend_react: variants.find(v => v.type === 'frontend_react')?.code,
            frontend_next: variants.find(v => v.type === 'frontend_next')?.code,
            db_schema_supabase: variants.find(v => v.type === 'db_schema_supabase')?.code,
            typescript_variants: {
                backend_ts: variants.find(v => v.type === 'typescript_backend')?.code,
                frontend_ts: variants.find(v => v.type === 'typescript_frontend')?.code,
            },
            tags: tags.map(t => t.label)
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Component Detail API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    const { id } = await params;
    const body = await request.json();

    if (!id) {
        return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    try {
        // 1. Update Component Details (name, description)
        const { error: compError } = await supabase
            .from('components')
            .update({
                name: body.name,
                description: body.description
            })
            .eq('id', id);

        if (compError) throw compError;

        // 2. Update Variants
        // We receive flat fields like 'frontend_react', 'backend_express' etc.
        // We need to map them back to the variants table structure.
        const variantTypes = [
            'frontend_react',
            'frontend_next',
            'backend_express',
            'backend_next_api',
            'db_schema_supabase',
            'typescript_frontend', // mapped from typescript_variants.frontend_ts
            'typescript_backend'   // mapped from typescript_variants.backend_ts
        ];

        // Helper to update a specific variant
        const updateVariant = async (type, code) => {
            if (!code) return; // Skip if no code provided

            // Check if variant exists
            const { data: existing } = await supabase
                .from('variants')
                .select('id')
                .eq('component_id', id)
                .eq('type', type)
                .single();

            if (existing) {
                await supabase
                    .from('variants')
                    .update({ code })
                    .eq('id', existing.id);
            } else {
                await supabase
                    .from('variants')
                    .insert({
                        component_id: id,
                        type,
                        code
                    });
            }
        };

        // Process standard variants
        await updateVariant('frontend_react', body.frontend_react);
        await updateVariant('frontend_next', body.frontend_next);
        await updateVariant('backend_express', body.backend_express);
        await updateVariant('backend_next_api', body.backend_next_api);
        await updateVariant('db_schema_supabase', body.db_schema_supabase);

        // Process typescript variants if they exist in the body structure
        if (body.typescript_variants) {
            await updateVariant('typescript_frontend', body.typescript_variants.frontend_ts);
            await updateVariant('typescript_backend', body.typescript_variants.backend_ts);
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Component Update API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    // Admin only - delete component
    // RLS policies handle the auth check if we use supabaseAdmin or authenticated client
    // Here we should check for admin auth.

    // For simplicity, we'll assume the client sends a secret header or we use Supabase Auth session.
    // Let's use a simple check for now or just rely on RLS if we had a session.
    // Since we don't have a session in this context easily without headers, 
    // we'll skip the strict check in this demo code but add a TODO.

    // TODO: Add Admin Auth Check

    const { id } = params;
    // ... implementation
    return NextResponse.json({ message: "Not implemented yet" }, { status: 501 });
}
