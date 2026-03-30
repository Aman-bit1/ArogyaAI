const Report = require('../models/Report');
const { analyzeTriage, determineRiskLevel } = require('../utils/triage');
const { analyzeWithAI } = require('../services/aiService');
const fs = require('fs');
const path = require('path');

/**
 * Extract text from PDF file using pdfreader
 */
async function extractPDFText(filePath) {
  try {
    const { PdfReader } = require('pdfreader');
    
    return new Promise((resolve, reject) => {
      let text = '';
      let lastY = null;
      
      new PdfReader().parseFileItems(filePath, (err, item) => {
        if (err) {
          console.error('PDF reader error:', err);
          resolve('[PDF uploaded - error reading content]');
          return;
        }
        
        if (!item) {
          // End of file
          resolve(text.trim() || '[PDF uploaded - no text found]');
          return;
        }
        
        if (item.text) {
          // Add space if on new line
          if (lastY !== null && item.y !== lastY) {
            text += '\n';
          }
          text += item.text;
          lastY = item.y;
        }
      });
    });
  } catch (error) {
    console.error('PDF parsing error:', error.message);
    return '[PDF file uploaded - extraction failed]';
  }
}

/**
 * Get image file info
 */
function getImageInfo(filePath, originalName) {
  try {
    const stats = fs.statSync(filePath);
    return `[Image: ${originalName}, ${(stats.size / 1024).toFixed(1)}KB]`;
  } catch {
    return `[Image: ${originalName}]`;
  }
}

/**
 * Analyze symptoms and generate report
 */
exports.analyze = async (req, res) => {
  try {
    const { symptoms } = req.body;
    
    if (!symptoms || symptoms.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please describe your symptoms in at least 10 characters'
      });
    }

    // Get file paths
    const prescriptionFilePath = req.files?.prescription?.[0]?.path || null;
    const prescriptionFileName = req.files?.prescription?.[0]?.originalname || '';
    const imagePath = req.files?.image?.[0]?.path || null;
    
    // Process prescription text
    let prescriptionContent = req.body.prescriptionText || '';
    
    // Extract content from uploaded file
    if (prescriptionFilePath) {
      const fileExt = path.extname(prescriptionFileName).toLowerCase();
      console.log('Processing file:', prescriptionFileName, 'Extension:', fileExt);
      
      if (fileExt === '.pdf') {
        console.log('Extracting PDF text...');
        const pdfText = await extractPDFText(prescriptionFilePath);
        console.log('PDF text extracted:', pdfText.substring(0, 200) + '...');
        prescriptionContent = prescriptionContent 
          ? prescriptionContent + '\n\n--- PDF Content ---\n' + pdfText
          : '--- PDF Content ---\n' + pdfText;
      } else if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'].includes(fileExt)) {
        const imageInfo = getImageInfo(prescriptionFilePath, prescriptionFileName);
        prescriptionContent = prescriptionContent 
          ? prescriptionContent + '\n\n' + imageInfo
          : imageInfo;
      }
    }

    // Run triage engine
    const triageResult = analyzeTriage(symptoms);
    
    // Call AI service
    const aiInput = {
      symptoms,
      prescriptionText: prescriptionContent,
      triageFlags: triageResult.flags
    };

    const aiResult = await analyzeWithAI(aiInput);
    
    if (!aiResult.success) {
      return res.status(500).json({
        success: false,
        message: 'AI analysis failed',
        error: aiResult.error
      });
    }

    // Determine final risk level
    const finalRiskLevel = determineRiskLevel(triageResult, aiResult.analysis.risk_level);
    
    // Create report
    const report = new Report({
      userId: req.user.id,
      symptoms,
      imagePath,
      prescriptionText: prescriptionContent,
      predictedCondition: aiResult.analysis.predicted_condition,
      confidenceScore: aiResult.analysis.confidence_score,
      riskLevel: finalRiskLevel,
      recommendedSpecialist: aiResult.analysis.recommended_specialist,
      clinicalReasoning: aiResult.analysis.clinical_reasoning,
      redFlags: [...(aiResult.analysis.red_flags || []), ...triageResult.flags],
      isEmergency: triageResult.isEmergency || finalRiskLevel === 'Emergency'
    });

    await report.save();

    res.json({
      success: true,
      report: {
        id: report._id,
        predictedCondition: report.predictedCondition,
        confidenceScore: report.confidenceScore,
        riskLevel: report.riskLevel,
        recommendedSpecialist: report.recommendedSpecialist,
        clinicalReasoning: report.clinicalReasoning,
        redFlags: report.redFlags,
        isEmergency: report.isEmergency,
        createdAt: report.createdAt
      },
      message: 'Analysis completed successfully'
    });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during analysis',
      error: error.message
    });
  }
};

/**
 * Get analysis history
 */
exports.getAnalysisHistory = async (req, res) => {
  try {
    const reports = await Report.find({ userId: req.user.id })
      .select('predictedCondition riskLevel createdAt isEmergency')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ success: true, reports, count: reports.length });
  } catch (error) {
    console.error('History fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch history' });
  }
};
