import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subAccountId } = await req.json();
    
    if (!subAccountId) {
      return Response.json({ error: 'subAccountId is required' }, { status: 400 });
    }

    // Get sub-account integrations
    const subAccounts = await base44.entities.SubAccount.filter({ id: subAccountId });
    const subAccount = subAccounts[0];

    if (!subAccount) {
      return Response.json({ error: 'Sub-account not found' }, { status: 404 });
    }

    const apiKey = subAccount.integrations?.elevenlabs?.api_key;
    
    if (!apiKey) {
      // Si pas connecté, renvoyer tableau vide au lieu d'erreur
      return Response.json([]);
    }
    
    const response = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: {
        'xi-api-key': apiKey
      }
    });
    
    if (!response.ok) {
      // Si erreur API, renvoyer tableau vide
      return Response.json([]);
    }
    
    const data = await response.json();
    return Response.json(data.voices || []);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});