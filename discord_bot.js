import { Client, GatewayIntentBits } from "discord.js";
import dotenv from "dotenv";
import { mainCommand, initializeTasks } from "./test.js";

dotenv.config();
const TOKEN = "MTQyODQwNzY2NjQ4MDI1MTAwMg.GNQAJt.HydFTBf8i6DB4252-bMs7qtTLj6W_MdKwyK0_k";

const CHANNEL_ID = "1428408903934415112";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// -------------------------
// Queue for single-task execution
// -------------------------
let isProcessing = false;
const commandQueue = [];

async function processQueue() {
  if (isProcessing || commandQueue.length === 0) return;

  isProcessing = true;
  const { message, command } = commandQueue.shift();

  try {
    await message.reply(`⏳ Generating test cases for: \`${command}\``);
    const sheetLink = await mainCommand(command);
    if (!sheetLink) {
      await message.reply(`⚠️ No matching task found for \`${command}\``);
      return;
    }
    await message.reply(`✅ Done! Test cases saved here:\n${sheetLink}`);
  } catch (err) {
    console.error(err);
    await message.reply(`❌ Oops! Something went wrong: ${err.message}`);
  } finally {
    isProcessing = false;
    if (commandQueue.length > 0) {
      processQueue();
    }
  }
}

// -------------------------
// Initialize tasks first, then start the bot
// -------------------------
(async () => {
  await initializeTasks(); // <- wait for ClickUp tasks to load

  client.once("ready", () => {
    console.log(`✅ Bot is online as ${client.user.tag}`);
  });

  client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (message.channel.id !== CHANNEL_ID) return;

    const msg = message.content.toLowerCase();

    if (msg.startsWith("generate") || msg.startsWith("test cases")) {
      const command = message.content
        .replace(/^generate/i, "")
        .replace(/^write test cases/i, "")
        .trim();

      if (!command) {
        return message.reply(
          "❌ Please specify the project/task after the command."
        );
      }

      // push to queue
      commandQueue.push({ message, command });
      processQueue();
    }
  });

  client.login(TOKEN);
})();
