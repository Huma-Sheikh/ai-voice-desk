/**
 * Download Conversation Transcript
 * Generates a downloadable transcript file
 */
export default async function downloadTranscript(request, context) {
  const { base44 } = context;
  const { conversation_id, format = 'txt' } = request.query;

  try {
    const conversation = await base44.asServiceRole.entities.Conversation.get(conversation_id);
    
    if (!conversation) {
      return {
        statusCode: 404,
        body: { error: 'Conversation not found' }
      };
    }

    let content;
    let contentType;
    let filename;

    if (format === 'json') {
      // JSON format
      content = JSON.stringify(conversation, null, 2);
      contentType = 'application/json';
      filename = `transcript_${conversation_id}.json`;
      
    } else if (format === 'csv') {
      // CSV format
      const csvRows = [
        ['Timestamp', 'Speaker', 'Message']
      ];
      
      conversation.messages.forEach(msg => {
        if (msg.role !== 'system') {
          csvRows.push([
            new Date(msg.timestamp).toLocaleString(),
            msg.role === 'user' ? 'Caller' : 'Agent',
            msg.content.replace(/"/g, '""') // Escape quotes
          ]);
        }
      });
      
      content = csvRows.map(row => `"${row.join('","')}"`).join('\n');
      contentType = 'text/csv';
      filename = `transcript_${conversation_id}.csv`;
      
    } else {
      // Plain text format (default)
      const header = `Call Transcript
Date: ${new Date(conversation.created_date).toLocaleString()}
Duration: ${Math.floor(conversation.duration / 60)}m ${conversation.duration % 60}s
Caller: ${conversation.caller_phone}
Agent: ${conversation.agent_id}

-----------------------------------

`;
      
      const messages = conversation.messages
        .filter(m => m.role !== 'system')
        .map(m => {
          const speaker = m.role === 'user' ? 'Caller' : 'Agent';
          const time = new Date(m.timestamp).toLocaleTimeString();
          return `[${time}] ${speaker}: ${m.content}`;
        })
        .join('\n\n');
      
      content = header + messages;
      contentType = 'text/plain';
      filename = `transcript_${conversation_id}.txt`;
    }

    return {
      statusCode: 200,
      body: content,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    };

  } catch (error) {
    console.error('Error downloading transcript:', error);
    return {
      statusCode: 500,
      body: { error: 'Failed to generate transcript' }
    };
  }
}