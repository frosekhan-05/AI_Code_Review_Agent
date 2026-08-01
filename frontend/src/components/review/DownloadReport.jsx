import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';

const DownloadReport = ({ review }) => {
  const downloadTXT = () => {
    try {
      const result = review.review_result 
        ? (typeof review.review_result === 'string' ? JSON.parse(review.review_result) : review.review_result)
        : {};

      const bugs = Array.isArray(review.bugs) ? review.bugs : JSON.parse(review.bugs || '[]');
      const security = Array.isArray(review.security_issues) ? review.security_issues : JSON.parse(review.security_issues || '[]');
      const performance = Array.isArray(review.performance_issues) ? review.performance_issues : JSON.parse(review.performance_issues || '[]');
      const quality = Array.isArray(review.quality_issues) ? review.quality_issues : JSON.parse(review.quality_issues || '[]');

      let text = `==================================================\n`;
      text += `AI CODE REVIEW REPORT: ${review.title || 'Untitled Review'}\n`;
      text += `==================================================\n\n`;
      text += `Language: ${review.language}\n`;
      text += `Date: ${new Date(review.created_at).toLocaleString()}\n`;
      text += `Overall Score: ${review.score}/100 (${review.rating})\n`;
      text += `Complexity: ${review.complexity || result.complexity || 'Medium'}\n\n`;
      text += `SUMMARY:\n${review.summary || result.summary || 'No summary available.'}\n\n`;

      text += `--------------------------------------------------\n`;
      text += `BUGS DETECTED (${bugs.length})\n`;
      text += `--------------------------------------------------\n`;
      bugs.forEach((b, i) => {
        text += `${i + 1}. [Line ${b.line || 'N/A'}] ${b.title || b.type} (${b.severity || 'Medium'})\n`;
        text += `   Description: ${b.description}\n`;
        if (b.why_problem) text += `   Why: ${b.why_problem}\n`;
        text += `   Fix: ${b.fix}\n\n`;
      });

      text += `--------------------------------------------------\n`;
      text += `SECURITY VULNERABILITIES (${security.length})\n`;
      text += `--------------------------------------------------\n`;
      security.forEach((s, i) => {
        text += `${i + 1}. [Line ${s.line || 'N/A'}] ${s.title || s.type} (${s.severity || 'High'})\n`;
        text += `   Description: ${s.description}\n`;
        text += `   Impact: ${s.why_problem}\n`;
        text += `   Fix: ${s.fix}\n\n`;
      });

      text += `--------------------------------------------------\n`;
      text += `PERFORMANCE ISSUES (${performance.length})\n`;
      text += `--------------------------------------------------\n`;
      performance.forEach((p, i) => {
        text += `${i + 1}. [Line ${p.line || 'N/A'}] ${p.title || p.type} (${p.severity || 'Medium'})\n`;
        text += `   Description: ${p.description}\n`;
        if (p.time_complexity) text += `   Complexity: ${p.time_complexity}\n`;
        text += `   Fix: ${p.fix}\n\n`;
      });

      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `code-review-report-${review.id}.txt`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Report downloaded as TXT!');
    } catch (err) {
      toast.error('Failed to generate TXT report');
    }
  };

  const downloadPDF = () => {
    try {
      const doc = new jsPDF();
      const result = review.review_result 
        ? (typeof review.review_result === 'string' ? JSON.parse(review.review_result) : review.review_result)
        : {};

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(99, 102, 241);
      doc.text('AI Code Review Report', 20, 30);

      doc.setFontSize(12);
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Title: ${review.title || 'Untitled Review'}`, 20, 42);
      doc.text(`Language: ${review.language}`, 20, 48);
      doc.text(`Overall Score: ${review.score}/100 (${review.rating})`, 20, 54);
      doc.text(`Date: ${new Date(review.created_at).toLocaleDateString()}`, 20, 60);

      doc.setDrawColor(241, 245, 249);
      doc.line(20, 68, 190, 68);

      doc.setFontSize(14);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('Executive Summary', 20, 78);

      doc.setFontSize(11);
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      const summaryText = review.summary || result.summary || 'No summary available.';
      const splitSummary = doc.splitTextToSize(summaryText, 170);
      doc.text(splitSummary, 20, 86);

      const nextY = 86 + (splitSummary.length * 6) + 10;
      doc.text(`A more detailed review can be viewed online inside the dashboard.`, 20, nextY);

      doc.save(`code-review-report-${review.id}.pdf`);
      toast.success('Report downloaded as PDF!');
    } catch (err) {
      toast.error('Failed to generate PDF report');
    }
  };

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <button className="btn btn-secondary btn-sm" onClick={downloadTXT}>
        <Download size={14} />
        Download TXT
      </button>
      <button className="btn btn-primary btn-sm" onClick={downloadPDF}>
        <Download size={14} />
        Download PDF
      </button>
    </div>
  );
};

export default DownloadReport;
