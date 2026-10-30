export interface PlayerProfile {
  id: string;
  name: string;
  isCaptain: boolean;
  isTopScorer: boolean;
  isPrimaryGoalkeeper: boolean;
  isKeyPlaymaker?: boolean;
  isKeyDefender?: boolean;
}

export interface TeamLineupData {
  teamName: string;
  baseXG: number;
  baseWinProbability: number; // 0 to 1
  absentPlayers: PlayerProfile[];
}

export interface LineupImpactResult {
  injuryPenaltyCoefficient: number; // -0.05 to -0.20
  adjustedXG: number;
  adjustedWinProbability: number; // 0 to 1
}

/**
 * Calculates the injury penalty coefficient for a team based on absent players.
 *
 * The coefficient ranges from -0.05 to -0.20 on team expected goals (xG).
 *
 * Points are assigned based on player importance:
 * - Top Scorer: 4 points
 * - Primary Goalkeeper: 3 points
 * - Captain: 2 points
 * - Key Playmaker: 3 points
 * - Key Defender: 2 points
 * - Other: 1 point
 *
 * The total points are mapped to a coefficient between -0.05 and -0.20.
 * A total of 0 points results in a 0.0 coefficient (no penalty).
 * A total of 1-3 points results in -0.05.
 * A total of 4-6 points results in -0.10.
 * A total of 7-9 points results in -0.15.
 * A total of 10+ points results in -0.20.
 */
export function calculateLineupImpact(data: TeamLineupData): LineupImpactResult {
  if (!data.absentPlayers || data.absentPlayers.length === 0) {
    return {
      injuryPenaltyCoefficient: 0,
      adjustedXG: data.baseXG,
      adjustedWinProbability: data.baseWinProbability,
    };
  }

  let totalPenaltyPoints = 0;

  for (const player of data.absentPlayers) {
    if (player.isTopScorer) {
      totalPenaltyPoints += 4;
    }
    if (player.isPrimaryGoalkeeper) {
      totalPenaltyPoints += 3;
    }
    if (player.isKeyPlaymaker) {
      totalPenaltyPoints += 3;
    }
    if (player.isCaptain) {
      totalPenaltyPoints += 2;
    }
    if (player.isKeyDefender) {
      totalPenaltyPoints += 2;
    }
    // Base penalty for any absence, assuming they are regular starters if in this list
    if (!player.isTopScorer && !player.isPrimaryGoalkeeper && !player.isKeyPlaymaker && !player.isCaptain && !player.isKeyDefender) {
      totalPenaltyPoints += 1;
    }
  }

  let penaltyCoefficient = 0;
  if (totalPenaltyPoints > 0) {
    if (totalPenaltyPoints <= 3) {
      penaltyCoefficient = -0.05;
    } else if (totalPenaltyPoints <= 6) {
      penaltyCoefficient = -0.10;
    } else if (totalPenaltyPoints <= 9) {
      penaltyCoefficient = -0.15;
    } else {
      penaltyCoefficient = -0.20;
    }
  }

  // Adjust xG: we multiply by (1 + penaltyCoefficient) since penaltyCoefficient is negative
  // For example, penalty of -0.10 means we keep 90% of xG
  const adjustedXG = Math.max(0, data.baseXG * (1 + penaltyCoefficient));

  // Adjust Win Probability: reduce proportionally, maybe with a slight exponential factor for high penalties
  // Keep it simple: direct proportional reduction, bounded
  const adjustedWinProbability = Math.max(0, data.baseWinProbability * (1 + penaltyCoefficient));

  return {
    injuryPenaltyCoefficient: penaltyCoefficient,
    adjustedXG: parseFloat(adjustedXG.toFixed(3)),
    adjustedWinProbability: parseFloat(adjustedWinProbability.toFixed(3)),
  };
}
