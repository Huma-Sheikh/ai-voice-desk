export default async function trackDemoView(request) {
  const { demo_id } = request.body;

  if (!demo_id) {
    return { error: 'demo_id is required' };
  }

  // Increment view count
  const demo = await base44.asServiceRole.entities.Demo.filter({ id: demo_id });
  
  if (demo.length === 0) {
    return { error: 'Demo not found' };
  }

  const currentViews = demo[0].views || 0;
  await base44.asServiceRole.entities.Demo.update(demo_id, {
    views: currentViews + 1
  });

  return { success: true, views: currentViews + 1 };
}