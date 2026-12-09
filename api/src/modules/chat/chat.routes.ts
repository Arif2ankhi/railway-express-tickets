import { GoogleGenAI } from "@google/genai";
import { Router } from "express";
import { getGeminiKey } from "../../config/env.ts";
import { setTimeout } from "node:timers/promises";


export const chatRouter = Router();

const env = getGeminiKey();

const ai = new GoogleGenAI({apiKey: env.gemini_api_key})

chatRouter.get('/general', async(req, res) =>{

    const interactions = await ai.interactions.create({
      model: env.gemini_model,
      input: 'Explain in one line how tomato become red'
    })

    console.log(interactions.output_text);

    res.send({
        mesage: interactions.output_text
    })
} )

chatRouter.get('/stream', async(req, res) =>{
    res.setHeader("Content-Type", "text/plain");

   
  const stream = await ai.interactions.create({
      model: env.gemini_model,
      input: 'Explain in one line Why Potatoes fries is not good for health',
      stream: true
    })

    for await (const event of stream) {
  console.log(event);
}
  
    console.log('Streaming completed!');
    res.send();

})