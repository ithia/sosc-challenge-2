1. I used OpenCode Desktop with the DeepSeek V4.1 Flash 1214 Free model to build my project. The model is available on Hugging Face at https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214.

2. The prompt that helped me the most was the initial prompt I gave to the AI:
I'm working on a project called Git Navigator for my college's open-source recruitment challenge.
The idea came from my own experience with GitHub. When I first started using it, I found it really confusing. There are so many sections like Code, Issues, Pull Requests, Actions, Conversation, Commits and Files Changed, and I didn't really understand what each of them was meant for.
I also struggled to figure out where exactly I was supposed to edit my code, where to find my committed changes and how to make changes after submitting a pull request.
So I want to build a simple website that helps beginners understand GitHub without feeling lost.
I want the website to explain the different sections, GitHub terms and basic contribution processes in very simple language. It should also guide users through common tasks, especially editing files and managing pull requests.
I'm still learning, so please keep the project beginner-friendly and don't make it unnecessarily complicated.
I would like to use HTML, CSS and JavaScript.
Before writing any code, help me plan the features and structure of the website. Explain what you think we should build, and let's work on it step by step. Please wait for my approval before creating the files.
This prompt helped me because it explained the problem I wanted to solve and gave the AI a clear idea of the kind of website I wanted to build. It also helped us plan the project before starting the actual development.

3. During development, an issue was found while testing the practice simulator. A dialog could cause a problem if it was closed and reopened very quickly. The AI identified this during testing and corrected the code so that the old closing event would not affect the newly opened dialog. The simulator was tested again to make sure the issue was fixed and the other features were working properly.

4. One important decision I made was to focus the project only on GitHub and make it beginner-friendly. I wanted to build something based on a problem I had personally faced instead of creating a tool with too many features. I also decided to keep the website simple and explain GitHub concepts in easy language so that someone who is completely new to open source can understand how to get started.