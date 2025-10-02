import 'dotenv/config';

import { chromium } from 'playwright';
import { Agent, run, tool, setTracingDisabled } from '@openai/agents';

import readline from 'readline';
import kleur from 'kleur';
import createBrowserTools from './tools.js';
import SYSTEM_PROMPT from './systemPrompt.js';
import { aisdk } from '@openai/agents-extensions';
import { google } from '@ai-sdk/google';
// --- System Configuration ---

setTracingDisabled(true);


const model = aisdk(google('gemini-2.0-flash'));

// --- Agent Execution Logic ---

const runAgentTask = async (message) => {
    let browser = null;
    try {
        browser = await chromium.launch({ headless: false });
        const page = await browser.newPage();
        const browserTools = createBrowserTools(page);

        const agent = new Agent({
            name: 'Selenium Agent',
            instructions: SYSTEM_PROMPT,
            tools: browserTools,
            model,
        });

        console.log(kleur.yellow(`\n🚀 Executing Task: "${message}"`));

        const result = await run(agent, message, { maxTurns: 25 });

        console.log(kleur.green("\n--- ✅ Agent Execution Finished ---"));
        console.log(kleur.bold("Final Output:"), result.finalOutput);
        console.log(kleur.green("----------------------------------\n"));

        console.log("Task completed. Browser will close in 3 seconds.");
        await new Promise(resolve => setTimeout(resolve, 3000));

    } catch (error) {
        console.error(kleur.red("\nAn error occurred during the agent execution:"), error);
    } finally {
        if (browser) {
            await browser.close();
            console.log(kleur.gray("Browser closed."));
        }
    }
};

const printBanner = () => {
    const banner = `
░B░O░T░B░U░D░D░Y░                                                                  
`;

    console.log(kleur.magenta(banner));
    console.log(kleur.bold().inverse(' Welcome to the BOTBUDDY AI Agent! '));
    console.log(kleur.gray("Describe the web task you want to automate. Type 'exit' to quit.\n"));
};

const main = () => {
    printBanner();

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: kleur.bold().blue('TASK > ')
    });

    rl.prompt();

    rl.on('line', async (line) => {
        const task = line.trim();
        if (task.toLowerCase() === 'exit') {
            console.log(kleur.yellow('Goodbye! 👋'));
            rl.close();
            process.exit(0);
        }

        if (task) {
            await runAgentTask(task);
        }

        rl.prompt();
    }).on('close', () => {
        process.exit(0);
    });
};

main();