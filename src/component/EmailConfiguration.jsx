import React, { useContext, useState } from "react";
import {
  Settings,
  Server,
  Anchor,
  Mail,
  Key,
  User,
  FileText,
  Upload,
  Eye,
  Info,
  CheckCircle,
  Download,
  Clock,
  Users,
  Send,
  AlertCircle,
  Loader,
  RefreshCw,
} from "lucide-react";
import RecipientsPreview from "./RecipientsReview";
import Instructions from "./Instruction";
import { AppContext } from "../context/AppContext";

// API Configuration
// const API_BASE_URL = 'http://localhost:3001/api';
const API_BASE_URL ='http://82.208.23.86:3001/api'

const EmailConfiguration = () => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [recipients, setRecipients] = useState([]);
  const [fileError, setFileError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({});
  const [attachments, setAttachments] = useState([]);

  // New states for API integration
  const [isTestingConfig, setIsTestingConfig] = useState(false);
  const [configTestResult, setConfigTestResult] = useState(null);
  const [isSendingEmails, setIsSendingEmails] = useState(false);
  const [sendingResult, setSendingResult] = useState(null);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const { setRecipientName } = useContext(AppContext);

  const safeHandleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // API Functions
  const testEmailConfiguration = async () => {
    if (!formData.smtpHost || !formData.smtpPort || !formData.senderEmail || !formData.emailPassword || !formData.senderName) {
      setConfigTestResult({
        success: false,
        message: "Please fill in all email configuration fields"
      });
      return;
    }

    setIsTestingConfig(true);
    setConfigTestResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/email/test-config`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          smtpHost: formData.smtpHost,
          smtpPort: parseInt(formData.smtpPort),
          email: formData.senderEmail,
          password: formData.emailPassword,
          senderName: formData.senderName
        })
      });

      const result = await response.json();
      setConfigTestResult(result);

      if (result.success) {
        // Auto-hide success message after 5 seconds
        setTimeout(() => setConfigTestResult(null), 5000);
      }
    } catch (error) {
      console.error('Email config test error:', error);
      setConfigTestResult({
        success: false,
        message: `Network error: ${error.message}`
      });
    } finally {
      setIsTestingConfig(false);
    }
  };

  const uploadCSVToBackend = async (file) => {
    const formData = new FormData();
    formData.append('csvFile', file);

    try {
      const response = await fetch(`${API_BASE_URL}/upload/csv`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      
      if (result.success) {
        return result.data.recipients;
      } else {
        throw new Error(result.message || 'Failed to upload CSV');
      }
    } catch (error) {
      console.error('CSV upload error:', error);
      throw error;
    }
  };

  const downloadSampleCSVFromBackend = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/upload/sample-csv`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'sample_recipients.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        throw new Error('Failed to download sample CSV');
      }
    } catch (error) {
      console.error('Sample CSV download error:', error);
      alert('Failed to download sample CSV. Please try again.');
    }
  };

  
const sendBulkEmails = async () => {
  if (
    !formData.smtpHost || !formData.senderEmail || !formData.emailPassword ||
    !formData.senderName || !formData.emailSubject || !formData.emailBody ||
    recipients.length === 0
  ) {
    alert('Please fill in all required fields and upload recipients file');
    return;
  }

  setIsSendingEmails(true);
  setSendingResult(null);

  try {
    // Email config object as backend expects
    const emailConfig = {
      smtpHost: formData.smtpHost,
      smtpPort: parseInt(formData.smtpPort),
      email: formData.senderEmail,
      password: formData.emailPassword,
      senderName: formData.senderName
    };

    // ✅ Convert email body to HTML for formatting preservation
    const htmlBody = formData.emailBody
      .replace(/\n/g, "<br>")
      .replace(/\s\s+/g, match => "&nbsp;".repeat(match.length));

    // ✅ Convert attachments to Base64 strings
    const attachmentsBase64 = await Promise.all(
      attachments.map(file => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            resolve({
              filename: file.name,
              content: reader.result.split(",")[1], // remove data:...;base64, prefix
              encoding: "base64"
            });
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      })
    );

    const payload = {
      emailConfig,
      emailSubject: formData.emailSubject,
      emailBody: htmlBody, // HTML version
      recipients: recipients,
      personalizeEmails: true,
      attachments: attachmentsBase64
    };

    const response = await fetch(`${API_BASE_URL}/email/send-bulk`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    setSendingResult(result);

    if (result.success && result.jobId) {
      setCurrentJobId(result.jobId);
      checkJobStatus(result.jobId);
    }
  } catch (error) {
    console.error("Bulk email send error:", error);
    setSendingResult({
      success: false,
      message: `Network error: ${error.message}`
    });
  } finally {
    setIsSendingEmails(false);
  }
};


   

  const checkJobStatus = async (jobId = currentJobId) => {
    if (!jobId) return;

    setIsCheckingStatus(true);

    try {
      const response = await fetch(`${API_BASE_URL}/email/status/${jobId}`);
      const result = await response.json();

      if (result.success) {
        setJobStatus(result.job);

        // Continue checking if job is still running
        if (result.job.status === 'sending' || result.job.status === 'started') {
          setTimeout(() => checkJobStatus(jobId), 2000); // Check every 2 seconds
        }
      }
    } catch (error) {
      console.error('Job status check error:', error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  // Enhanced file upload with backend integration
   const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsProcessing(true);
    setFileError(null);
    setUploadedFile(file);

    try {
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const text = e.target.result;
          let parsedRecipients = [];

          if (file.name.toLowerCase().endsWith(".csv")) {
            parsedRecipients = parseCSV(text);
          } else if (file.name.toLowerCase().endsWith(".xlsx") || file.name.toLowerCase().endsWith(".xls")) {
            parsedRecipients = await parseExcel(file);
          }

          if (parsedRecipients.length === 0) {
            throw new Error("No valid recipients found in the file.");
          }

          setRecipients(parsedRecipients);
          safeHandleInputChange("recipientsFile", file);
          safeHandleInputChange("recipients", parsedRecipients);

          // ✅ Context me first recipient ka name set karo
          setRecipientName(parsedRecipients || "");

        } catch (error) {
          setFileError(error.message);
          setRecipients([]);
        } finally {
          setIsProcessing(false);
        }
      };

      reader.onerror = () => {
        setFileError("Error reading file. Please try again.");
        setIsProcessing(false);
      };

      reader.readAsText(file);
    } catch (error) {
      setFileError(error.message);
      setIsProcessing(false);
    }
  };

  // Fallback CSV parser for frontend
  const parseCSV = (text) => {
    const lines = text.split("\n").filter((line) => line.trim() !== "");
    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map((header) => header.trim().toLowerCase());
    const emailIndex = headers.findIndex((h) => h.includes("email"));
    const nameIndex = headers.findIndex((h) => h.includes("name"));

    if (emailIndex === -1) {
      throw new Error('Email column not found. Please ensure your file has an "email" column.');
    }

    const recipients = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((val) => val.trim());
      const email = values[emailIndex]?.replace(/"/g, "");
      const name = nameIndex !== -1 ? values[nameIndex]?.replace(/"/g, "") : `User ${i}`;

      if (email && email.includes("@")) {
        recipients.push({ email, name, id: i });
      }
    }

    return recipients;
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      <div className="xl:col-span-2 space-y-8">
        {/* SMTP Configuration */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 hover:shadow-2xl transition-all duration-300">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-50 rounded-xl shadow-sm">
                <Settings className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">
                Email Configuration
              </h2>
            </div>
            
            {/* Test Configuration Button */}
            <button
              onClick={testEmailConfiguration}
              disabled={isTestingConfig}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isTestingConfig ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
              {isTestingConfig ? 'Testing...' : 'Test Config'}
            </button>
          </div>

          {/* Configuration Test Result */}
          {configTestResult && (
            <div className={`mb-6 p-4 rounded-lg border ${
              configTestResult.success 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="flex items-center gap-2">
                {configTestResult.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600" />
                )}
                <span className="font-medium">{configTestResult.message}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* SMTP Host */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Server className="w-4 h-4 text-gray-500" />
                SMTP Host
              </label>
              <input
                type="text"
                value={formData?.smtpHost || ""}
                onChange={(e) => safeHandleInputChange("smtpHost", e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all duration-200 bg-gray-50 hover:bg-white hover:border-gray-300 shadow-sm"
                placeholder="smtp.gmail.com"
              />
            </div>

            {/* SMTP Port */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Anchor className="w-4 h-4 text-gray-500" />
                SMTP Port
              </label>
              <input
                type="text"
                value={formData?.smtpPort || ""}
                onChange={(e) => safeHandleInputChange("smtpPort", e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all duration-200 bg-gray-50 hover:bg-white hover:border-gray-300 shadow-sm"
                placeholder="587"
              />
            </div>

            {/* Sender Email */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Mail className="w-4 h-4 text-gray-500" />
                Sender Email
              </label>
              <input
                type="email"
                value={formData?.senderEmail || ""}
                onChange={(e) => safeHandleInputChange("senderEmail", e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all duration-200 bg-gray-50 hover:bg-white hover:border-gray-300 shadow-sm"
                placeholder="your@email.com"
              />
            </div>

            {/* Email Password */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Key className="w-4 h-4 text-gray-500" />
                Email Password / App Password
              </label>
              <input
                type="password"
                value={formData?.emailPassword || ""}
                onChange={(e) => safeHandleInputChange("emailPassword", e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all duration-200 bg-gray-50 hover:bg-white hover:border-gray-300 shadow-sm"
                placeholder="App Password for Gmail"
              />
            </div>

            {/* Sender Name */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <User className="w-4 h-4 text-gray-500" />
                Sender Name
              </label>
              <input
                type="text"
                value={formData?.senderName || ""}
                onChange={(e) => safeHandleInputChange("senderName", e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all duration-200 bg-gray-50 hover:bg-white hover:border-gray-300 shadow-sm"
                placeholder="Your Name"
              />
            </div>

            {/* Email Subject */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <FileText className="w-4 h-4 text-gray-500" />
                Email Subject
              </label>
              <input
                type="text"
                value={formData?.emailSubject || ""}
                onChange={(e) => safeHandleInputChange("emailSubject", e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all duration-200 bg-gray-50 hover:bg-white hover:border-gray-300 shadow-sm"
                placeholder="Hello {{name}}! Your subject here"
              />
            </div>
          </div>
        </div>

        {/* Email Body Section */}
        {/* Email Body Section */}
<div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 hover:shadow-2xl transition-all duration-300">
  <div className="flex items-center gap-3 mb-6">
    <div className="p-3 bg-green-50 rounded-xl shadow-sm">
      <FileText className="w-6 h-6 text-green-600" />
    </div>
    <h2 className="text-2xl font-bold text-gray-800">
      Email Body
    </h2>
  </div>

  <div className="space-y-3">
    <textarea
      value={formData?.emailBody || ""}
      onChange={(e) => safeHandleInputChange("emailBody", e.target.value)}
      style={{
        whiteSpace: "pre-wrap",
        minHeight: "200px",
        overflow: "hidden"
      }}
      onInput={(e) => {
        e.target.style.height = "auto";
        e.target.style.height = e.target.scrollHeight + "px";
        safeHandleInputChange("emailBody", e.target.value);
      }}
      className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-green-100 focus:border-green-400 outline-none transition-all duration-200 bg-gray-50 hover:bg-white hover:border-gray-300 resize-none shadow-sm"
      placeholder="Hello {{name}},&#10;&#10;Welcome to our service! We're excited to have you on board.&#10;&#10;Best regards,&#10;{{senderName}}"
    />

    {/* Attachment Upload */}
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">Attachments</label>
      <input
        type="file"
        multiple
        onChange={(e) => {
          const files = Array.from(e.target.files);
          setAttachments((prev) => [...prev, ...files]);
          e.target.value = ""; // reset so same file can be re-added if removed
        }}
        className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4
          file:rounded-lg file:border-0
          file:text-sm file:font-semibold
          file:bg-green-50 file:text-green-600
          hover:file:bg-green-100 cursor-pointer"
      />
    </div>

    {/* Attachment List */}
    {attachments.length > 0 && (
      <div className="mt-2 space-y-2">
        {attachments.map((file, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-2"
          >
            <span className="text-sm text-gray-700 truncate max-w-xs">{file.name}</span>
            <button
              type="button"
              onClick={() =>
                setAttachments((prev) => prev.filter((_, i) => i !== idx))
              }
              className="text-red-500 hover:text-red-700 text-sm font-semibold"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    )}

    {/* Info Box */}
    <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
      <Info className="w-4 h-4 text-blue-500" />
      <span>
        Use {"{{name}}"} for recipient names, {"{{email}}"} for emails, and other CSV column names for personalization
      </span>
    </div>
  </div>
</div>


        {/* File Upload & Settings Section */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 hover:shadow-2xl transition-all duration-300">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-purple-50 rounded-xl shadow-sm">
              <Upload className="w-6 h-6 text-purple-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">
              Upload Recipients File (Excel/CSV)
            </h2>
          </div>

          {/* File Upload Area */}
          <div className="mb-6">
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 hover:border-gray-400 transition-all duration-200"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-3"></div>
                    <p className="text-sm text-blue-600 font-semibold">Processing file...</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-10 h-10 mb-3 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload Excel or CSV file</span>
                    </p>
                    <p className="text-xs text-gray-400">Supported formats: .xlsx, .xls, .csv (CSV recommended)</p>
                  </>
                )}
              </div>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                disabled={isProcessing}
              />
            </label>
            
            {/* File Upload Status */}
            {uploadedFile && !fileError && recipients.length > 0 && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium text-green-800">
                      File uploaded: {uploadedFile.name}
                    </span>
                  </div>
                  <span className="text-sm text-green-700 bg-green-100 px-2 py-1 rounded-full font-medium">
                    {recipients.length} recipients
                  </span>
                </div>
              </div>
            )}

            {/* File Error */}
            {fileError && (
              <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <span className="text-sm font-medium text-red-800">
                    Error: {fileError}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Delay and Batch Size Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Clock className="w-4 h-4 text-gray-500" />
                Delay Between Emails (seconds)
              </label>
              <input
                type="number"
                value={formData?.emailDelay || "1"}
                onChange={(e) => safeHandleInputChange("emailDelay", e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all duration-200 bg-gray-50 hover:bg-white hover:border-gray-300 shadow-sm"
                placeholder="1"
                min="1"
              />
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Users className="w-4 h-4 text-gray-500" />
                Batch Size
              </label>
              <input
                type="number"
                value={formData?.batchSize || "50"}
                onChange={(e) => safeHandleInputChange("batchSize", e.target.value)}
                className="w-full px-4 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all duration-200 bg-gray-50 hover:bg-white hover:border-gray-300 shadow-sm"
                placeholder="50"
                min="1"
              />
            </div>
          </div>

          {/* Send Button */}
          <div className="mt-8">
            <button 
              onClick={sendBulkEmails}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-4 px-6 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSendingEmails || recipients.length === 0 || !formData?.smtpHost || !formData?.senderEmail}
            >
              {isSendingEmails ? (
                <Loader className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
              {isSendingEmails ? 'Sending Emails...' : 'Send Bulk Emails'}
            </button>
          </div>

          {/* Sending Result */}
          {sendingResult && (
            <div className={`mt-4 p-4 rounded-lg border ${
              sendingResult.success 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="flex items-center gap-2">
                {sendingResult.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600" />
                )}
                <span className="font-medium">{sendingResult.message}</span>
                {sendingResult.jobId && (
                  <span className="text-xs bg-green-100 px-2 py-1 rounded-full">
                    Job ID: {sendingResult.jobId.substring(0, 8)}...
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Job Status */}
          {jobStatus && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <RefreshCw className={`w-4 h-4 text-blue-600 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                  <span className="font-medium text-blue-800">Email Sending Progress</span>
                </div>
                <span className="text-sm text-blue-600 font-medium">
                  {jobStatus.progress}%
                </span>
              </div>
              
              <div className="w-full bg-blue-200 rounded-full h-2 mb-3">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${jobStatus.progress}%` }}
                ></div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-gray-700">{jobStatus.sentCount}</div>
                  <div className="text-gray-500">Sent</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-700">{jobStatus.failedCount}</div>
                  <div className="text-gray-500">Failed</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-700">{jobStatus.totalEmails}</div>
                  <div className="text-gray-500">Total</div>
                </div>
              </div>
              
              <div className="mt-2 text-center">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  jobStatus.status === 'completed' 
                    ? 'bg-green-100 text-green-800'
                    : jobStatus.status === 'failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {jobStatus.status.toUpperCase()}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="xl:col-span-1 space-y-8">
        <RecipientsPreview recipients={recipients} />
        
        {/* Sample File Download */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 hover:shadow-2xl transition-all duration-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-50 rounded-xl shadow-sm">
              <Download className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-800">
              Sample File
            </h3>
          </div>
          
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">
            Download a sample CSV file to see the required format:
          </p>
          
          <button
            onClick={downloadSampleCSVFromBackend}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold py-3 px-4 rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            Download Sample CSV
          </button>
        </div>
        
        <Instructions />
      </div>
    </div>
  );
};

export default EmailConfiguration;