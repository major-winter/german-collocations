import type { Request, Response } from "express";
import type { PractisePrepositions } from "../../application/ports/in/PractisePrepositions.ts";
import type { PractiseVerbs } from "../../application/ports/in/PractiseVerbs.ts";

// GET /api/practice/:word (#137) and /api/practice/:word/prepositions (#139); 404 when the word has no practice.
export function createPracticeHandler(useCase: PractiseVerbs | PractisePrepositions) {
  return async (req: Request, res: Response): Promise<void> => {
    const wordParam = req.params.word;
    const word = Array.isArray(wordParam) ? wordParam[0] : wordParam;
    if (!word || word.trim() === "") {
      res.status(400).json({ error: "word parameter is required" });
      return;
    }
    try {
      const practice = await useCase.practise(word);
      if (practice === null) {
        res.status(404).json({ error: `no practice for word "${word}"` });
        return;
      }
      res.status(200).json(practice);
    } catch (err) {
      console.error("Error building practice:", err);
      res.status(500).json({ error: "internal server error" });
    }
  };
}
