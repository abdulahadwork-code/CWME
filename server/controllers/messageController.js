import Chat from "../models/Chat.js"
import User from "../models/User.js"
import axios from "axios"
import imagekit from "../configs/imageKit.js"
import openai from '../configs/openai.js'


// Text-based AI Chat Message Controller
export const textMessageController = async (req, res) => {
    try {
        const userId = req.user._id
        //Check credits
        if(req.user.credits < 1){
            return res.json({success: false, message:"you dont have enough credits to use this feature"})
        }
        const {chatId, prompt} = req.body

        const chat = await Chat.findOne({userId, _id: chatId})
        chat.messages.push({role: "user", content: prompt, timestamp: Date.now(),isImage: false})
        
        const { choices } = await openai.chat.completions.create({
    model: "gemini-3.6-flash",
    messages: [
       
        {
            role: "user",
            content: prompt,
        },
    ],
});
 const reply ={...choices[0].message, timestamp: Date.now(),isImage: false}
 res.json({success:true, reply})
 chat.messages.push(reply)
 await chat.save()
 await User.updateOne({_id: userId}, {$inc: {credits: -1}})

    } catch (error) {
   res.json({success: false, message: error.message})
    }
}
// Image Generation Message Controller
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Polls the ImageKit AI-generation URL until the image is actually ready
const fetchGeneratedImage = async (url, { maxAttempts = 30, delayMs = 5000 } = {}) => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const response = await axios.get(url, { responseType: "arraybuffer" });
        const isIntermediate = response.headers['is-intermediate-response'] === 'true';

        console.log(`Attempt ${attempt}: content-type=${response.headers['content-type']}, bytes=${response.data.length}, intermediate=${isIntermediate}`);

        if (!isIntermediate) {
            return response;
        }
        await sleep(delayMs);
    }
    throw new Error("Image generation timed out — ImageKit did not finish preparing the asset in time");
};

export const imageMessageController = async (req, res) => {
    try {
        const userId = req.user._id;
        if (req.user.credits < 2) {
            return res.json({ success: false, message: "You don't have enough credits to use this feature" });
        }
        const { prompt, chatId, isPublished } = req.body;

        const chat = await Chat.findOne({ userId, _id: chatId });
        if (!chat) {
            return res.json({ success: false, message: "Chat not found" });
        }
        chat.messages.push({ role: "user", content: prompt, timestamp: Date.now(), isImage: false });

        const encodedPrompt = encodeURIComponent(prompt);
        const generatedImageUrl = `${process.env.IMAGEKIT_URL_ENDPOINT}/ik-genimg-prompt-${encodedPrompt}/quickgpt/${Date.now()}.png?tr=w-800,h-800`;

        const aiImageResponse = await fetchGeneratedImage(generatedImageUrl);

        const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data, "binary").toString('base64')}`;

        const uploadResponse = await imagekit.upload({
            file: base64Image,
            fileName: `${Date.now()}.png`,
            folder: "CWME"
        });

        console.log("Uploaded file size:", uploadResponse.size, "URL:", uploadResponse.url);

        const reply = {
            role: 'assistant',
            content: uploadResponse.url,
            timestamp: Date.now(),
            isImage: true,
            isPublished
        };

        res.json({ success: true, reply });
        chat.messages.push(reply);
        await chat.save();
        await User.updateOne({ _id: userId }, { $inc: { credits: -2 } });

    } catch (error) {
        console.log("imageMessageController error:", error.message);
        return res.json({ success: false, message: error.message });
    }
};