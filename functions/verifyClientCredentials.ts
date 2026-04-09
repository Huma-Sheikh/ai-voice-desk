import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { link_id, username, password } = await req.json();

    if (!link_id || !username || !password) {
      return Response.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // Find the shareable link
    const links = await base44.asServiceRole.entities.ShareableClientLink.filter({ 
      link_id,
      is_active: true 
    });

    if (links.length === 0) {
      return Response.json({ success: false, error: 'Invalid or inactive link' }, { status: 401 });
    }

    const link = links[0];

    // Verify username
    if (link.access_username !== username) {
      return Response.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
    }

    // Verify password
    const encoder = new TextEncoder();
    const encodedPassword = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encodedPassword);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const passwordHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    if (link.access_password_hash !== passwordHash) {
      return Response.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
    }

    // Update last accessed
    await base44.asServiceRole.entities.ShareableClientLink.update(link.id, {
      last_accessed: new Date().toISOString()
    });

    // Generate a simple session token
    const sessionToken = Math.random().toString(36).substring(2) + Date.now().toString(36);

    return Response.json({
      success: true,
      sub_account_id: link.sub_account_id,
      session_token: sessionToken,
      client_name: link.name
    });
  } catch (error) {
    console.error('Error verifying credentials:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});