(function(window){
  window.IWP = window.IWP || {};

  function escapeXml(s){
    return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function exportXML(data){
    const doc = ['<?xml version="1.0" encoding="utf-8"?>','<resume>'];
    doc.push('<personal>');
    doc.push(`<name>${escapeXml(data.name||'')}</name>`);
    doc.push(`<email>${escapeXml(data.email||'')}</email>`);
    doc.push(`<phone>${escapeXml(data.phone||'')}</phone>`);
    doc.push(`<location>${escapeXml(data.location||'')}</location>`);
    doc.push(`<role>${escapeXml(data.role||'')}</role>`);
    doc.push('</personal>');

    doc.push('<summary>'+escapeXml(data.summary||'')+'</summary>');
    doc.push('<education>');
    (data.education||'').split('\n').forEach(line=>{ if(line.trim()) doc.push('<item>'+escapeXml(line.trim())+'</item>'); });
    doc.push('</education>');

    doc.push('<skills>');
    (data.skills||'').split(',').forEach(s=>{ if(s.trim()) doc.push('<skill>'+escapeXml(s.trim())+'</skill>'); });
    doc.push('</skills>');

    doc.push('<experience>');
    (data.experience||'').split('\n\n').forEach(block=>{ if(block.trim()) doc.push('<entry>'+escapeXml(block.trim())+'</entry>'); });
    doc.push('</experience>');

    doc.push('<projects>');
    (data.projects||'').split('\n').forEach(line=>{ if(line.trim()) doc.push('<project>'+escapeXml(line.trim())+'</project>'); });
    doc.push('</projects>');

    doc.push('</resume>');
    const xml = doc.join('\n');

    const blob = new Blob([xml], {type:'application/xml'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = (data.name?data.name.replace(/\s+/g,'_'):'resume') + '.xml';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  async function uploadXML(data){
    const doc = ['<?xml version="1.0" encoding="utf-8"?>','<resume>'];
    doc.push('<personal>');
    doc.push(`<name>${escapeXml(data.name||'')}</name>`);
    doc.push(`<email>${escapeXml(data.email||'')}</email>`);
    doc.push(`<phone>${escapeXml(data.phone||'')}</phone>`);
    doc.push(`<location>${escapeXml(data.location||'')}</location>`);
    doc.push(`<role>${escapeXml(data.role||'')}</role>`);
    doc.push('</personal>');
    doc.push('<summary>'+escapeXml(data.summary||'')+'</summary>');
    doc.push('<education>');
    (data.education||'').split('\n').forEach(line=>{ if(line.trim()) doc.push('<item>'+escapeXml(line.trim())+'</item>'); });
    doc.push('</education>');
    doc.push('<skills>');
    (data.skills||'').split(',').forEach(s=>{ if(s.trim()) doc.push('<skill>'+escapeXml(s.trim())+'</skill>'); });
    doc.push('</skills>');
    doc.push('<experience>');
    (data.experience||'').split('\n\n').forEach(block=>{ if(block.trim()) doc.push('<entry>'+escapeXml(block.trim())+'</entry>'); });
    doc.push('</experience>');
    doc.push('<projects>');
    (data.projects||'').split('\n').forEach(line=>{ if(line.trim()) doc.push('<project>'+escapeXml(line.trim())+'</project>'); });
    doc.push('</projects>');
    doc.push('</resume>');
    const xml = doc.join('\n');

    try{
      const resp = await fetch('http://localhost:4000/api/resume', {
        method: 'POST',
        headers: {'Content-Type':'application/xml'},
        body: xml
      });
      const json = await resp.json().catch(()=>null);
      if(json && json.ok){
        // return server response to caller for further handling
        return json;
      }else{
        const err = (json && json.error) ? json.error : resp.statusText || 'Upload failed';
        throw new Error(err);
      }
    }catch(e){
      // Bubble error to caller
      throw e;
    }
  }

  function exportPDF(data){
    try{
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({unit:'pt', format:'letter'});
      const includeCover = document.getElementById('cover-checkbox') && document.getElementById('cover-checkbox').checked;
      const margin = 40;
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const columnGap = 20;
      const colWidth = (pageWidth - margin*2 - columnGap)/2;
      let y = margin;

      // Cover page (optional)
      if(includeCover && data.summary){
        doc.setFont('helvetica','bold'); doc.setFontSize(26); doc.text(data.name||'Your Name', margin, 120);
        doc.setFontSize(12); doc.setFont('helvetica','normal'); doc.text((data.email||'') + (data.phone?(' • '+data.phone):''), margin, 150);
        doc.setFontSize(14); doc.setFont('helvetica','bold'); doc.text('Cover Letter', margin, 200);
        const coverLines = doc.splitTextToSize(data.summary||'', doc.internal.pageSize.getWidth()-margin*2);
        doc.setFont('helvetica','normal'); doc.text(coverLines, margin, 230);
        doc.addPage();
      }

      // Header
      doc.setFont('helvetica', 'bold'); doc.setFontSize(20);
      doc.text(data.name||'Your Name', margin, y);
      y += 26;
      doc.setFontSize(11); doc.setFont('helvetica','normal');
      doc.text((data.email||'') + (data.phone?(' • '+data.phone):''), margin, y);
        if(data.role){
          const rx = pageWidth - margin; // Calculate rightX based on pageWidth
          doc.setFontSize(10);
          doc.setTextColor(124,92,255);
          doc.text(String(data.role), rx, margin + 4, { align: 'right' });
          doc.setTextColor(0,0,0);
        }
      y += 18;

      // Summary across full width
      doc.setFontSize(12); doc.setFont('helvetica','bold'); doc.text('Summary', margin, y); y += 14;
      doc.setFont('helvetica','normal');
      const summaryLines = doc.splitTextToSize(data.summary||'', pageWidth - margin*2);
      doc.text(summaryLines, margin, y);
      y += summaryLines.length * 14 + 8;

      // Start two-column area
      let leftY = y;
      let rightY = y;
      const leftX = margin;
      const rightX = margin + colWidth + columnGap;

      // Left column: Education, Skills
      if(data.education){
        doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.text('Education', leftX, leftY); leftY += 14;
        doc.setFont('helvetica','normal');
        (data.education||'').split('\n').forEach(line=>{ const lines = doc.splitTextToSize(line, colWidth); doc.text(lines, leftX, leftY); leftY += lines.length*12 + 6; });
        leftY += 6;
      }
      if(data.skills){
        doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.text('Skills', leftX, leftY); leftY += 14;
        doc.setFont('helvetica','normal'); const skillsLine = doc.splitTextToSize(data.skills||'', colWidth); doc.text(skillsLine, leftX, leftY); leftY += skillsLine.length*12 + 6;
      }

      // Right column: Experience, Projects
      if(data.experience){
        doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.text('Experience', rightX, rightY); rightY += 14;
        doc.setFont('helvetica','normal');
        (data.experience||'').split('\n\n').forEach(block=>{ const lines = doc.splitTextToSize(block, colWidth); doc.text(lines, rightX, rightY); rightY += lines.length*12 + 8; if(rightY > pageHeight - margin){ doc.addPage(); rightY = margin; } });
      }
      if(data.projects){
        if(rightY > pageHeight - margin - 60){ doc.addPage(); rightY = margin; }
        doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.text('Projects', rightX, rightY); rightY += 14;
        doc.setFont('helvetica','normal');
        (data.projects||'').split('\n').forEach(line=>{ const lines = doc.splitTextToSize(line, colWidth); doc.text(lines, rightX, rightY); rightY += lines.length*12 + 6; if(rightY > pageHeight - margin){ doc.addPage(); rightY = margin; } });
      }

      // If left column longer, nothing to do; if content overflows pages in left column, it's a simple layout — column balancing is not implemented here.
      doc.save((data.name?data.name.replace(/\s+/g,'_'):'resume') + '.pdf');
    }catch(e){ alert('PDF export failed: '+e.message); }
  }

  window.IWP.export = { exportXML, uploadXML, exportPDF };
})(window);
