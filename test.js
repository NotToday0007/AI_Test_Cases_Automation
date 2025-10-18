// import axios from "axios";
// import OpenAI from "openai";
// import fs from "fs";
// import path from "path";
// import XLSX from "xlsx";
// import { createRequire } from "module";
// const require = createRequire(import.meta.url);
// import * as docx from "docx";
// import Tesseract from "tesseract.js";
// import { google } from "googleapis";
// import stringSimilarity from "string-similarity";  // ⭐ added for fuzzy search

// // ===============================
// // CONFIG
// // ===============================
// const CLICKUP_API_KEY = "pk_122401264_NQVR9S1PJ5TW79KY2NBDJCD66VLIGV6K"; // 🔴 replace with your real key
// const BASE = "https://api.clickup.com/api/v2";
// const SPACE_ID = "90181772537"; // 🔴 replace with your space ID
// const HEADERS = { Authorization: CLICKUP_API_KEY };

// const OPENROUTER_API_KEY = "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"; // 🔴 replace with your key

// // Google Sheets config
// const GOOGLE_KEY_FILE = "C:/Personal_Project/Clickup_project/eminent-tape-474113-u0-81d5cb207fd1.json";
// const SPREADSHEET_ID = "1JJx4wDG51crPvcSmQy6IkONbuhf40RwVitoHxufBwOQ";

// // ===============================
// // OPENROUTER CLIENT
// // ===============================
// const openai = new OpenAI({
//   baseURL: "https://openrouter.ai/api/v1",
//   apiKey: OPENROUTER_API_KEY,
//   defaultHeaders: {
//     "HTTP-Referer": "http://localhost",
//     "X-Title": "ClickUp QA Test Generator",
//   },
// });

// // ===============================
// // HELPERS
// // ===============================
// function generateFileName(projectName, taskName) {
//   const now = new Date();
//   const timestamp = `${now.getFullYear()}${(now.getMonth() + 1)
//     .toString()
//     .padStart(2, "0")}${now.getDate().toString().padStart(2, "0")}_${now
//     .getHours()
//     .toString()
//     .padStart(2, "0")}${now.getMinutes().toString().padStart(2, "0")}`;
//   return `TestCases_${projectName.replace(/\s+/g, "")}_${taskName.replace(/\s+/g, "")}_${timestamp}.xlsx`;
// }

// function saveToExcel(testCases, fileName) {
//   const rows = testCases.split("\n").map((r) => r.split("\t"));
//   const worksheet = XLSX.utils.aoa_to_sheet(rows);
//   const workbook = XLSX.utils.book_new();
//   XLSX.utils.book_append_sheet(workbook, worksheet, "TestCases");
//   XLSX.writeFile(workbook, fileName);
//   console.log(`✅ Test cases saved to ${fileName}`);
// }

// async function saveToGoogleSheets(testCases) {
//   const auth = new google.auth.GoogleAuth({
//     keyFile: GOOGLE_KEY_FILE,
//     scopes: ["https://www.googleapis.com/auth/spreadsheets"],
//   });
//   const sheets = google.sheets({ version: "v4", auth });

//   const rows = testCases.split("\n").map((r) => r.split("\t"));

//   await sheets.spreadsheets.values.append({
//     spreadsheetId: SPREADSHEET_ID,
//     range: "Sheet1!A1",
//     valueInputOption: "RAW",
//     requestBody: { values: rows },
//   });

//   console.log(`✅ Test cases written to Google Sheets: https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}`);
// }

// async function extractDocxText(buffer) {
//   return "DOCX text parsing placeholder";
// }

// async function runOCR(url) {
//   const { data } = await axios.get(url, { responseType: "arraybuffer" });
//   const { data: { text } } = await Tesseract.recognize(Buffer.from(data), "eng");
//   return text;
// }

// // ===============================
// // CLICKUP API
// // ===============================
// async function getAllTasks() {
//   const foldersRes = await axios.get(`${BASE}/space/${SPACE_ID}/folder`, { headers: HEADERS });
//   const allTasks = [];
//   for (const folder of foldersRes.data.folders) {
//     const listsRes = await axios.get(`${BASE}/folder/${folder.id}/list`, { headers: HEADERS });
//     for (const list of listsRes.data.lists) {
//       const tasksRes = await axios.get(`${BASE}/list/${list.id}/task`, { headers: HEADERS });
//       tasksRes.data.tasks.forEach((task) => {
//         allTasks.push({ project: list.name, taskName: task.name, taskId: task.id });
//       });
//     }
//   }
//   return allTasks;
// }

// async function getTaskDetails(taskId) {
//   const res = await axios.get(`${BASE}/task/${taskId}`, { headers: HEADERS });
//   return res.data;
// }

// // ===============================
// // AI TEST CASE GENERATION
// // ===============================
// async function generateTestCases(fullDescription) {
//   const completion = await openai.chat.completions.create({
//     model: "mistralai/mixtral-8x7b-instruct",
//     messages: [
//       {
//         role: "system",
//         content: `You are a senior QA engineer.Write test cases in clean tabular format.
// Output MUST be plain text with each column separated by a TAB (\t), and each row on a new line.

// Columns:
// SL\tTest ID\tTest Description\tTest Steps\tExpected Result\tStatus

// Rules:
// - Do NOT add Markdown, | pipes, or extra formatting.
// - Each row must have exactly 6 fields separated by \t.
// - Status defaults to "Not Executed".`
//       },
//       {
//         role: "user",
//         content: `Generate detailed test cases for this feature/task:\n\n${fullDescription}`,
//       },
//     ],
//     temperature: 0.5,
//     max_tokens: 1000,
//   });
//   return completion.choices[0].message.content;
// }

// // ===============================
// // MAIN
// // ===============================
// async function main(projectName, taskQuery) {
//   const tasks = await getAllTasks();

//   // filter tasks by project name
//   const projectTasks = tasks.filter(
//     (t) => t.project.trim().toLowerCase() === projectName.trim().toLowerCase()
//   );

//   if (projectTasks.length === 0) return console.log("❌ Project not found");

//   // fuzzy match taskQuery with all task names
//   const taskNames = projectTasks.map((t) => t.taskName);
//   const { bestMatch } = stringSimilarity.findBestMatch(taskQuery, taskNames);

//   if (bestMatch.rating < 0.3) return console.log("❌ No close match for task name");

//   const match = projectTasks.find((t) => t.taskName === bestMatch.target);

//   console.log(`✅ Found: ${match.project} → ${match.taskName} (ID: ${match.taskId})`);
//   const details = await getTaskDetails(match.taskId);
//   let fullDescription = details.text_content || "";

//   if (details.attachments && details.attachments.length > 0) {
//     for (const att of details.attachments) {
//       const ext = att.title.split(".").pop().toLowerCase();
//       console.log(`📎 Processing attachment: ${att.title}`);
//       try {
//         if (ext === "pdf") {
//           const buffer = await axios.get(att.url, { responseType: "arraybuffer" });
//           const pdfText = await pdfParse(buffer.data);
//           fullDescription += `\n\n[PDF: ${att.title}]\n${pdfText.text}`;
//         }
//         if (ext === "docx") {
//           const buffer = await axios.get(att.url, { responseType: "arraybuffer" });
//           const docText = await extractDocxText(buffer.data);
//           fullDescription += `\n\n[DOCX: ${att.title}]\n${docText}`;
//         }
//         if (["png", "jpg", "jpeg"].includes(ext)) {
//           const ocrText = await runOCR(att.url);
//           fullDescription += `\n\n[Image: ${att.title}]\n${ocrText}`;
//         }
//       } catch (err) {
//         console.log("⚠️ Failed to read attachment:", err.message);
//       }
//     }
//   }

//   console.log("\n🧪 Generating AI Test Cases...");
//   const aiOutput = await generateTestCases(fullDescription);
//   console.log("\n✅ AI Output Ready");

//   const fileName = generateFileName(projectName, match.taskName);
//   saveToExcel(aiOutput, fileName); // save locally
//   await saveToGoogleSheets(aiOutput); // save to Google Sheets
// }

// // ===============================
// // TERMINAL INPUT
// // ===============================
// const command = process.argv.slice(2).join(" ");
// if (!command) {
//   console.log('Usage: node testcases.js "project 1 bug in leads page"');
//   process.exit(1);
// }

// // Parse input: "project 1 bug in leads page"
// const projectMatch = command.match(/project\s+(\d+)/i);
// if (!projectMatch) {
//   console.log("❌ Could not parse project name");
//   process.exit(1);
// }

// const projectName = `Project ${projectMatch[1]}`;
// const taskQuery = command.replace(/project\s+\d+/i, "").trim();

// main(projectName, taskQuery);




// ===============================
// test.js — Clean & Future-Proof
// ===============================

import axios from "axios";
import OpenAI from "openai";
import XLSX from "xlsx";
import fs from "fs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);

const pdfParse = require("pdf-parse");

import mammoth from "mammoth";
import Tesseract from "tesseract.js";
import stringSimilarity from "string-similarity";
import { google } from "googleapis";
import dotenv from "dotenv";
dotenv.config();

// ===============================
// CONFIG
// ===============================
const CLICKUP_API_KEY = "pk_122401264_NQVR9S1PJ5TW79KY2NBDJCD66VLIGV6K"; // 🔴 replace with your real key
const BASE = "https://api.clickup.com/api/v2";
const SPACE_ID = "90181772537"; // 🔴 replace with your space ID
const HEADERS = { Authorization: CLICKUP_API_KEY };

const OPENROUTER_API_KEY = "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"; // 🔴 replace with your key

// Google Sheets config
const GOOGLE_KEY_FILE = "C:/Personal_Project/Clickup_project/eminent-tape-474113-u0-81d5cb207fd1.json";
const SPREADSHEET_ID = "1JJx4wDG51crPvcSmQy6IkONbuhf40RwVitoHxufBwOQ";

// ===============================
// OPENROUTER CLIENT
// ===============================
const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "http://localhost",
    "X-Title": "ClickUp QA Test Generator",
  },
});

// ===============================
// HELPERS
// ===============================
function normalize(str) {
  return str?.toLowerCase()?.replace(/[^\w\s]/g, "")?.trim() || "";
}

function generateFileName(projectName, taskName) {
  const now = new Date();
  const timestamp = `${now.getFullYear()}${(now.getMonth() + 1)
    .toString()
    .padStart(2, "0")}${now.getDate().toString().padStart(2, "0")}_${now
    .getHours()
    .toString()
    .padStart(2, "0")}${now.getMinutes().toString().padStart(2, "0")}`;
  return `TestCases_${projectName.replace(/\s+/g, "")}_${taskName.replace(
    /\s+/g,
    ""
  )}_${timestamp}.xlsx`;
}

function saveToExcel(testCases, fileName) {
  const rows = testCases.split("\n").map((r) => r.split("\t"));
  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "TestCases");
  XLSX.writeFile(workbook, fileName);
  console.log(`✅ Test cases saved to ${fileName}`);
}

async function saveToGoogleSheets(testCases) {
  const key = JSON.parse(fs.readFileSync(GOOGLE_KEY_FILE, "utf8"));
  const client = new google.auth.JWT({
    email: key.client_email,
    key: key.private_key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth: client });
  const rows = testCases.split("\n").map((r) => r.split("\t"));

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: "Sheet1!A1",
    valueInputOption: "RAW",
    requestBody: { values: rows },
  });

  return `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}`;
}

async function extractDocxText(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

async function runOCR(url) {
  const { data } = await axios.get(url, { responseType: "arraybuffer" });
  const {
    data: { text },
  } = await Tesseract.recognize(Buffer.from(data), "eng");
  return text;
}

// ===============================
// CLICKUP
// ===============================
export let tasks = []; // global

export async function getAllTasks() {
  const foldersRes = await axios.get(`${BASE}/space/${SPACE_ID}/folder`, {
    headers: HEADERS,
  });
  const allTasks = [];
  for (const folder of foldersRes.data.folders) {
    const listsRes = await axios.get(`${BASE}/folder/${folder.id}/list`, {
      headers: HEADERS,
    });
    for (const list of listsRes.data.lists) {
      const tasksRes = await axios.get(`${BASE}/list/${list.id}/task`, {
        headers: HEADERS,
      });
      tasksRes.data.tasks.forEach((task) => {
        allTasks.push({
          project: list.name,
          taskName: task.name,
          taskId: task.id,
        });
      });
    }
  }
  return allTasks;
}

export async function initializeTasks() {
  tasks = await getAllTasks();
  console.log(`✅ All tasks loaded: ${tasks.length}`);
}

async function getTaskDetails(taskId) {
  const res = await axios.get(`${BASE}/task/${taskId}`, { headers: HEADERS });
  return res.data;
}
// ===============================
// AI TEST CASES
// ===============================
async function generateTestCases(fullDescription) {
  const completion = await openai.chat.completions.create({
    model: "mistralai/mixtral-8x7b-instruct",
    messages: [
      {
        role: "system",
        content: `You are a senior QA engineer. Write test cases in tabular format (TAB separated, 6 columns: SL, Test ID, Test Description, Test Steps, Expected Result, Status). Status defaults to "Not Executed".`,
      },
      {
        role: "user",
        content: `Generate detailed test cases for:\n\n${fullDescription}`,
      },
    ],
    temperature: 0.5,
    max_tokens: 1000,
  });

  return completion.choices[0].message.content;
}


// ===============================
// MAIN COMMAND
// ===============================
export async function mainCommand(command) {
  console.log(`🟢 Received Command: ${command}`);

  const sprintMatch = command.match(/test\s+sprint\s+0*(\d+)/i);
  const sprintNum = sprintMatch ? sprintMatch[1].padStart(2, "0") : null;
  const projectName = sprintNum ? `Test Sprint ${sprintNum}` : null;

  let projectTasks = [];
  if (projectName) {
    projectTasks = tasks.filter((t) =>
      normalize(t.project).includes(normalize(projectName))
    );
  }

  if (!projectTasks.length) {
    console.warn("⚠️ No exact project found, using all tasks for fuzzy match...");
    projectTasks = tasks;
  }

const normalizedQuery = normalize(command);
const combinedNames = projectTasks.map(
  (t) => `${normalize(t.project)} ${normalize(t.taskName)}`
);

const { bestMatch } = stringSimilarity.findBestMatch(normalizedQuery, combinedNames);

// find the index manually
const matchedIndex = combinedNames.findIndex(
  (name) => name === bestMatch.target
);

const matchedTask = projectTasks[matchedIndex];

if (!matchedTask) {
  console.error("❌ Fuzzy match failed — no task found.");
  return null;
}

  console.log(
    `✅ Best Match [${bestMatch.rating.toFixed(2)}]: ${matchedTask.project} → ${matchedTask.taskName} (ID: ${matchedTask.taskId})`
  );

  const details = await getTaskDetails(matchedTask.taskId);
  let fullDescription = details.text_content || "";

  if (details.attachments?.length > 0) {
    console.log("📎 Found attachments, extracting text...");
    for (const att of details.attachments) {
      const ext = att.title.split(".").pop().toLowerCase();
      try {
        if (ext === "pdf") {
          const buffer = await axios.get(att.url, { responseType: "arraybuffer" });
          const pdfText = await pdfParse(buffer.data);
          fullDescription += `\n\n[PDF: ${att.title}]\n${pdfText.text}`;
        } else if (ext === "docx") {
          const buffer = await axios.get(att.url, { responseType: "arraybuffer" });
          const docText = await extractDocxText(buffer.data);
          fullDescription += `\n\n[DOCX: ${att.title}]\n${docText}`;
        } else if (["png", "jpg", "jpeg"].includes(ext)) {
          const ocrText = await runOCR(att.url);
          fullDescription += `\n\n[Image: ${att.title}]\n${ocrText}`;
        }
      } catch (err) {
        console.log("⚠️ Failed to process attachment:", err.message);
      }
    }
  }

  console.log("\n🧠 Generating AI Test Cases...");
  const aiOutput = await generateTestCases(fullDescription);
  const fileName = generateFileName(matchedTask.project, matchedTask.taskName);

  saveToExcel(aiOutput, fileName);
  const sheetLink = await saveToGoogleSheets(aiOutput);

  console.log(`✅ Done! Sheet: ${sheetLink}`);
  return sheetLink;
}