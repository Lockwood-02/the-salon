import type { AuthMode, AuthStep, View } from "../types/terminal";

export const bootLines = [
  "Initializing The Salon v0.1.0...",
  "Mounting local identity files...",
  "Starting network services...",
  "Initializing community database...",
  "Loading user profiles...",
  "Starting salon daemon...",
  "System ready.",
];

export const titleArt: Record<View, string> = {
  home: String.raw`
 _______ _            _____       _             
|__   __| |          / ____|     | |            
   | |  | |__   ___ | (___   __ _| | ___  _ __  
   | |  | '_ \ / _ \ \___ \ / _' | |/ _ \| '_ \ 
   | |  | | | |  __/ ____) | (_| | | (_) | | | |
   |_|  |_| |_|\___||_____/ \__,_|_|\___/|_| |_|
   
`,
  login: String.raw`
 _                 _       
| |               (_)      
| |     ___   __ _ _ _ __  
| |    / _ \ / _' | | '_ \ 
| |___| (_) | (_| | | | | |
|______\___/ \__, |_|_| |_|
              __/ |        
             |___/      

`,
  signup: String.raw`
  _____ _               _    _       
 / ____(_)             | |  | |      
| (___  _  __ _ _ __   | |  | |_ __  
 \___ \| |/ _' | '_ \  | |  | | '_ \ 
 ____) | | (_| | | | | | |__| | |_) |
|_____/|_|\__, |_| |_|  \____/| .__/ 
           __/ |              | |    
          |___/               |_|   

`,
  profile: String.raw`
 _____            __ _ _      
|  __ \          / _(_) |     
| |__) | __ ___ | |_ _| | ___ 
|  ___/ '__/ _ \|  _| | |/ _ \
| |   | | | (_) | | | | |  __/
|_|   |_|  \___/|_| |_|_|\___|

`,
};

export const authSteps: Record<AuthMode, AuthStep[]> = {
  login: [
    { field: "email", label: "email" },
    { field: "password", label: "password", secret: true },
  ],
  signup: [
    { field: "email", label: "email" },
    { field: "username", label: "username" },
    { field: "displayName", label: "display name" },
    { field: "password", label: "password", secret: true },
  ],
};

export const homeReplies: Record<string, string[]> = {
  help: [
    "Available commands:",
    "help          - Show this help message",
    "schema        - Show the starter database tables",
    "login         - Begin account sign in",
    "signup        - Begin account creation",
    "profile       - View your profile",
    "profile [user]- View another user's profile",
    "create        - Compose a new post",
    "feed          - Open the public feed panel",
    "open [n]      - Open a feed/profile post by number",
    "logout        - Sign out of your account",
    "back/close    - Close the active side panel",
    "clear         - Clear terminal history",
  ],
  schema: [
    "Starter tables:",
    "profiles      - Public account metadata tied to Supabase Auth",
    "posts         - Top-level posts and replies",
    "follows       - Follower relationships",
    "reactions     - Likes and boosts",
    "saved_posts   - Private saved post list",
  ],
  feed: ["Public post stream is not mounted yet."],
};
