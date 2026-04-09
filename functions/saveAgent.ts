import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { agentId, agentData } = body;

    console.log('Saving agent:', agentId, agentData);

    let result;
    if (agentId) {
      // Update existing agent
      result = await base44.entities.AIAgent.update(agentId, agentData);
    } else {
      // Create new agent
      result = await base44.entities.AIAgent.create(agentData);
    }

    return Response.json({ 
      success: true, 
      agent: result 
    });

  } catch (error) {
    console.error('Error saving agent:', error);
    return Response.json({ 
      error: error.message || 'Failed to save agent' 
    }, { status: 500 });
  }
});