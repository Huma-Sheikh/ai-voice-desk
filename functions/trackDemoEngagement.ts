export default async function trackDemoEngagement(request) {
  const { demo_id } = request.body;

  if (!demo_id) {
    return { error: 'demo_id is required' };
  }

  // Increment engagement count
  const demo = await base44.asServiceRole.entities.Demo.filter({ id: demo_id });
  
  if (demo.length === 0) {
    return { error: 'Demo not found' };
  }

  const currentEngagements = demo[0].engagements || 0;
  await base44.asServiceRole.entities.Demo.update(demo_id, {
    engagements: currentEngagements + 1
  });

  return { success: true, engagements: currentEngagements + 1 };
}