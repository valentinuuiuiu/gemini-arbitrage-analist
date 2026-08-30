import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * Configure the Swarm MCP Server
 * This server exposes tools for agents to fetch local historical stats
 * and live odds, replacing static decision layers with data-driven endpoints.
 */
export const mcpServer = new Server(
  {
    name: 'sports-swarm-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools for the Swarm Agents
mcpServer.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'get_historical_stats',
        description: 'Fetch historical match stats (last 5, xG, corners) for a specific team from the local data source.',
        inputSchema: {
          type: 'object',
          properties: {
            teamName: {
              type: 'string',
              description: 'The exact name of the team (e.g., "FCSB", "CFR Cluj")',
            },
          },
          required: ['teamName'],
        },
      },
      {
        name: 'fetch_live_odds',
        description: 'Fetch live market odds for a match from allowed web endpoints/bookmakers.',
        inputSchema: {
          type: 'object',
          properties: {
            homeTeam: { type: 'string', description: 'Home team name' },
            awayTeam: { type: 'string', description: 'Away team name' },
          },
          required: ['homeTeam', 'awayTeam'],
        },
      },
    ],
  };
});

// Implement tool execution logic
mcpServer.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'get_historical_stats') {
    const teamName = args?.teamName as string;
    if (!teamName) {
      throw new Error('teamName is required');
    }

    try {
      const dataPath = path.join(process.cwd(), 'data', 'historical-stats.json');
      const fileData = await fs.readFile(dataPath, 'utf-8');
      const statsDatabase = JSON.parse(fileData);
      
      const teamStats = statsDatabase[teamName] || null;
      
      if (!teamStats) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: `Team '${teamName}' not found in local historical database.` }),
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(teamStats),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ error: 'Failed to read local stats file.', details: (error as Error).message }),
          },
        ],
        isError: true,
      };
    }
  }

  if (name === 'fetch_live_odds') {
    const home = args?.homeTeam as string;
    const away = args?.awayTeam as string;
    
    if (!home || !away) {
      throw new Error('homeTeam and awayTeam are required');
    }

    // In a real scenario, this would call an external API or scrape real-time odds.
    // For now, it returns a simulated data-driven response wrapping standard market margins.
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({
            match: `${home} vs ${away}`,
            marketAverage: {
              home: 2.15,
              draw: 3.25,
              away: 3.55
            },
            bookmakers: {
              superbet: { home: 2.10, draw: 3.30, away: 3.60, margin: '4.2%' },
              casaPariurilor: { home: 2.05, draw: 3.35, away: 3.70, margin: '4.0%' },
              unibet: { home: 2.15, draw: 3.25, away: 3.55, margin: '3.8%' }
            },
            fetchedAt: new Date().toISOString()
          }),
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});
