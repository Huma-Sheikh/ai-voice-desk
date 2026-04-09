import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { sub_account_id, availability } = body;

    if (!sub_account_id || !availability) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Update sub-account availability
    await base44.asServiceRole.entities.SubAccount.update(sub_account_id, {
      availability
    });

    return Response.json({ 
      success: true, 
      message: 'Availability updated successfully' 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});