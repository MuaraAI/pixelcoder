// Hint economy: a hint always costs more than the stage pays out, so hinting is
// never self-funding and cannot be spammed. One purchase unlocks the stage for good.
export const goldReward = (stageNumber) => 20 + Math.max(1, Number(stageNumber) || 1) * 6;

export const hintCost = (stageNumber) => 20 + Math.max(1, Number(stageNumber) || 1) * 10;
