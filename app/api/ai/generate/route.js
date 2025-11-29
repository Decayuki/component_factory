import { generateComponent } from '@/lib/ai/generator';
import { supabase, supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const body = await request.json();
        const { feature, provider, stackOptions, projectId, image } = body;

        if (!feature) {
            return NextResponse.json({ error: 'Feature name is required' }, { status: 400 });
        }

        // 1. Check if component already exists (optional, but good practice)
        // For now, we assume the frontend did the search first.

        // 2. Generate with AI
        const generatedData = await generateComponent(feature, provider, stackOptions);

        // 3. Save to Supabase
        // We need supabaseAdmin to write if we have RLS enabled and no user session, 
        // OR we can use the public client if we allowed public writes (which we didn't).
        // So we must use supabaseAdmin (service role) here since this is a server-side operation 
        // acting on behalf of the system to populate the DB.

        if (!supabaseAdmin) {
            console.error("Supabase Admin client not available. Cannot save component.");
            return NextResponse.json(
                { error: 'Server configuration error: Database access unavailable. Please check SUPABASE_SERVICE_ROLE_KEY.' },
                { status: 500 }
            );
        }

        // Insert Component
        const { data: component, error: compError } = await supabaseAdmin
            .from('components')
            .insert({
                name: generatedData.name,
                slug: generatedData.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
                description: generatedData.description,
                keywords: generatedData.keywords,
                provider_used: provider
            })
            .select()
            .single();

        if (compError) throw compError;

        const componentId = component.id;

        // Insert Workflows
        if (generatedData.workflow && generatedData.workflow.length > 0) {
            const workflowRows = generatedData.workflow.map((step, index) => ({
                component_id: componentId,
                step_number: index + 1,
                content: step
            }));
            await supabaseAdmin.from('workflows').insert(workflowRows);
        }

        // Insert Variants
        const variants = [];
        if (generatedData.backend_express) variants.push({ component_id: componentId, type: 'backend_express', code: generatedData.backend_express });
        if (generatedData.backend_next_api) variants.push({ component_id: componentId, type: 'backend_next_api', code: generatedData.backend_next_api });
        if (generatedData.frontend_react) variants.push({ component_id: componentId, type: 'frontend_react', code: generatedData.frontend_react });
        if (generatedData.frontend_next) variants.push({ component_id: componentId, type: 'frontend_next', code: generatedData.frontend_next });
        if (generatedData.db_schema_supabase) variants.push({ component_id: componentId, type: 'db_schema_supabase', code: generatedData.db_schema_supabase });
        if (generatedData.typescript_variants?.backend_ts) variants.push({ component_id: componentId, type: 'typescript_backend', code: generatedData.typescript_variants.backend_ts });
        if (generatedData.typescript_variants?.frontend_ts) variants.push({ component_id: componentId, type: 'typescript_frontend', code: generatedData.typescript_variants.frontend_ts });

        if (variants.length > 0) {
            await supabaseAdmin.from('variants').insert(variants);
        }

        // Insert Tags (from keywords or notes if needed, but keywords are already in component)
        // Let's add explicit tags if we want to search by them separately
        if (generatedData.keywords && generatedData.keywords.length > 0) {
            const tagRows = generatedData.keywords.map(k => ({
                component_id: componentId,
                label: k
            }));
            await supabaseAdmin.from('tags').insert(tagRows);
        }

        return NextResponse.json({ ...generatedData, id: componentId, slug: component.slug });

    } catch (error) {
        console.error('Generation API Error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
