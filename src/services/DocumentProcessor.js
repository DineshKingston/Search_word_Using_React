import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker with a specific version that's known to work
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// Alternative configuration options (uncomment one if the above doesn't work):
// pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
// pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js'; // If you have the file in public folder

class DocumentProcessor {
  async processFile(file) {
    const fileName = file.name.toLowerCase();
    
    if (fileName.endsWith('.pdf')) {
      return await this.extractTextFromPDF(file);
    } else if (fileName.endsWith('.docx')) {
      return await this.extractTextFromWord(file);
    } else if (fileName.endsWith('.txt')) {
      return await this.extractTextFromTxt(file);
    } else {
      throw new Error('Unsupported file format. Please use PDF, DOCX, or TXT files.');
    }
  }

  async extractTextFromPDF(file) {
    try {
      console.log('Starting PDF text extraction...');
      const arrayBuffer = await file.arrayBuffer();
      
      // Use the updated API format
      const loadingTask = pdfjsLib.getDocument({
        data: arrayBuffer,
        // Disable worker if there are still issues
        // disableWorker: true
      });
      
      const pdf = await loadingTask.promise;
      console.log(`PDF loaded with ${pdf.numPages} pages`);
      
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        console.log(`Processing page ${i}...`);
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + ' ';
      }

      console.log('PDF text extraction completed');
      return fullText.trim();
    } catch (error) {
      console.error('PDF extraction error:', error);
      throw new Error('Failed to extract text from PDF: ' + error.message);
    }
  }

  async extractTextFromWord(file) {
    try {
      console.log('Starting Word document text extraction...');
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      console.log('Word document text extraction completed');
      return result.value;
    } catch (error) {
      console.error('Word extraction error:', error);
      throw new Error('Failed to extract text from Word document: ' + error.message);
    }
  }

  async extractTextFromTxt(file) {
    try {
      console.log('Starting TXT file text extraction...');
      const text = await file.text();
      console.log('TXT file text extraction completed');
      return text;
    } catch (error) {
      console.error('TXT extraction error:', error);
      throw new Error('Failed to extract text from TXT file: ' + error.message);
    }
  }

  searchInText(text, searchTerm) {
    if (!text || !searchTerm) {
      return { occurrences: [], totalCount: 0 };
    }

    // Split text into sentences
    const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 0);
    
    // Create regex pattern for whole word matching (case insensitive)
    const pattern = new RegExp(`\\b${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    
    const occurrences = [];
    let totalMatches = 0;
    let occurrenceNumber = 0;

    sentences.forEach((sentence, index) => {
      const matches = sentence.match(pattern);
      if (matches) {
        totalMatches += matches.length;
        occurrenceNumber++;
        
        occurrences.push({
          occurrenceNumber: occurrenceNumber,
          sentence: sentence.trim(),
          matchCount: matches.length,
          sentenceIndex: index
        });
      }
    });

    return {
      occurrences: occurrences,
      totalCount: totalMatches
    };
  }
}

export default DocumentProcessor;