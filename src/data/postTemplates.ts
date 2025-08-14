// Pre-built post templates for quick content creation

export interface PostTemplate {
  id: string;
  title: string;
  category: string;
  content: string;
  platforms: string[];
  hashtags: string[];
  description: string;
  tone: 'professional' | 'casual' | 'inspiring' | 'educational';
}

export const postTemplates: PostTemplate[] = [
  // Welcome & Introduction Posts
  {
    id: 'welcome-platform',
    title: 'Platform Launch Announcement',
    category: 'announcement',
    content: `🚀 Excited to launch CSM Smart Connect - our new Customer Success Management platform!

✨ What makes it special:
• AI-powered content creation
• Multi-platform social media management  
• Team collaboration tools
• Analytics & insights dashboard

Ready to transform your content strategy? Let's connect! ���

#CSM #ContentStrategy #SocialMediaManagement #AI #Startup`,
    platforms: ['linkedin', 'twitter'],
    hashtags: ['CSM', 'ContentStrategy', 'SocialMediaManagement', 'AI', 'Startup'],
    description: 'Announce the launch of your CSM platform',
    tone: 'professional'
  },
  
  {
    id: 'team-introduction',
    title: 'Meet the Team',
    category: 'behind-the-scenes',
    content: `👋 Meet the amazing team behind CSM Smart Connect!

Our passionate group of developers, designers, and strategists work tirelessly to bring you the best content management experience.

What drives us? Creating tools that help businesses tell their stories and connect with their audiences authentically.

#TeamSpotlight #BehindTheScenes #ContentCreators #TeamWork`,
    platforms: ['linkedin', 'instagram'],
    hashtags: ['TeamSpotlight', 'BehindTheScenes', 'ContentCreators', 'TeamWork'],
    description: 'Introduce your team to build personal connections',
    tone: 'casual'
  },

  // Educational Content
  {
    id: 'content-strategy-tips',
    title: 'Content Strategy Best Practices',
    category: 'educational',
    content: `📚 5 Content Strategy Tips That Actually Work:

1️⃣ Know your audience deeply - create buyer personas
2️⃣ Maintain consistent brand voice across platforms
3️⃣ Use data to guide content decisions
4️⃣ Create content pillars for organized messaging
5️⃣ Engage authentically with your community

Which tip resonates most with your experience? 💭

#ContentStrategy #DigitalMarketing #SocialMediaTips #MarketingStrategy`,
    platforms: ['linkedin', 'twitter', 'facebook'],
    hashtags: ['ContentStrategy', 'DigitalMarketing', 'SocialMediaTips', 'MarketingStrategy'],
    description: 'Share valuable educational content to establish authority',
    tone: 'educational'
  },

  {
    id: 'ai-content-guide',
    title: 'AI in Content Creation',
    category: 'educational',
    content: `🤖 How AI is Revolutionizing Content Creation:

✅ Faster ideation and brainstorming
✅ Personalized content at scale
✅ Data-driven content optimization
✅ Automated scheduling and distribution
✅ Real-time performance insights

The future of content isn't about replacing creativity - it's about amplifying it.

What's your experience with AI tools? 

#AI #ContentCreation #DigitalTransformation #Innovation #MarTech`,
    platforms: ['linkedin', 'twitter'],
    hashtags: ['AI', 'ContentCreation', 'DigitalTransformation', 'Innovation', 'MarTech'],
    description: 'Educational content about AI in content creation',
    tone: 'educational'
  },

  // Product Updates
  {
    id: 'feature-announcement',
    title: 'New Feature Release',
    category: 'product-update',
    content: `🎉 New Feature Alert: AI-Powered Content Suggestions!

Our latest update includes:
🧠 Smart content recommendations
📊 Performance prediction
⏰ Optimal posting time suggestions
🎯 Audience-specific content variations

Early users are seeing 40% better engagement rates!

Ready to try it? Link in comments 👇

#ProductUpdate #AI #ContentOptimization #SocialMediaTools`,
    platforms: ['linkedin', 'twitter', 'facebook'],
    hashtags: ['ProductUpdate', 'AI', 'ContentOptimization', 'SocialMediaTools'],
    description: 'Announce new product features and capabilities',
    tone: 'professional'
  },

  // Engagement Posts
  {
    id: 'question-engagement',
    title: 'Community Question',
    category: 'engagement',
    content: `💭 Quick question for our community:

What's your biggest challenge when creating content for multiple social media platforms?

A) Finding time to create quality content
B) Maintaining consistent brand voice
C) Tracking performance across platforms
D) Coming up with fresh ideas regularly

Drop your answer (and any other challenges) in the comments! 

#Community #ContentChallenges #SocialMediaManagement #ContentCreation`,
    platforms: ['linkedin', 'facebook', 'instagram'],
    hashtags: ['Community', 'ContentChallenges', 'SocialMediaManagement', 'ContentCreation'],
    description: 'Engage your audience with interactive questions',
    tone: 'casual'
  },

  {
    id: 'user-testimonial',
    title: 'Customer Success Story',
    category: 'testimonial',
    content: `⭐ Customer Spotlight ⭐

"CSM Smart Connect helped us increase our social media engagement by 250% in just 3 months. The AI suggestions are spot-on, and the scheduling feature saves us hours every week!" 

- Sarah M., Marketing Manager

Stories like these fuel our passion for building better tools 🔥

#CustomerSuccess #Testimonial #SocialMediaGrowth #ContentManagement`,
    platforms: ['linkedin', 'twitter', 'facebook'],
    hashtags: ['CustomerSuccess', 'Testimonial', 'SocialMediaGrowth', 'ContentManagement'],
    description: 'Share customer success stories and testimonials',
    tone: 'inspiring'
  },

  // Industry Insights
  {
    id: 'industry-trends',
    title: 'Social Media Trends 2024',
    category: 'industry-insights',
    content: `📈 Top Social Media Trends We're Watching in 2024:

🎥 Short-form video content continues to dominate
🤝 Community-building takes priority over follower count
🎯 Hyper-personalized content becomes the norm
�� Social commerce integration deepens
🔍 Voice and visual search optimization grows

Which trend will impact your strategy most? 

#SocialMediaTrends #DigitalMarketing #ContentStrategy #2024Trends`,
    platforms: ['linkedin', 'twitter'],
    hashtags: ['SocialMediaTrends', 'DigitalMarketing', 'ContentStrategy', '2024Trends'],
    description: 'Share industry insights and trending topics',
    tone: 'professional'
  },

  // Motivational Content
  {
    id: 'monday-motivation',
    title: 'Monday Motivation',
    category: 'motivational',
    content: `☀️ Monday Motivation:

"The best content doesn't just inform or entertain - it connects people to ideas, brands to communities, and thoughts to actions."

Every post is an opportunity to make a meaningful connection. What story will you tell this week?

#MondayMotivation #ContentCreation #Storytelling #Community #Inspiration`,
    platforms: ['linkedin', 'instagram', 'facebook'],
    hashtags: ['MondayMotivation', 'ContentCreation', 'Storytelling', 'Community', 'Inspiration'],
    description: 'Motivational content to inspire your audience',
    tone: 'inspiring'
  },

  // Tips & Tricks
  {
    id: 'productivity-hack',
    title: 'Productivity Tip',
    category: 'tips',
    content: `⚡ Productivity Hack: The Content Batch Method

Instead of creating content daily:
1. Dedicate 2-3 hours weekly to content creation
2. Create 7-14 posts in one session
3. Schedule everything in advance
4. Use remaining time for engagement & strategy

Result: More consistent posting + better work-life balance 🎯

Try it and let us know how it works for you!

#ProductivityTips #ContentPlanning #TimeManagement #SocialMediaStrategy`,
    platforms: ['linkedin', 'twitter', 'instagram'],
    hashtags: ['ProductivityTips', 'ContentPlanning', 'TimeManagement', 'SocialMediaStrategy'],
    description: 'Share practical tips and productivity hacks',
    tone: 'educational'
  }
];

// Template categories for filtering
export const templateCategories = [
  'announcement',
  'educational',
  'product-update',
  'engagement',
  'testimonial',
  'industry-insights',
  'motivational',
  'tips',
  'behind-the-scenes'
];

// Get templates by category
export function getTemplatesByCategory(category: string): PostTemplate[] {
  return postTemplates.filter(template => template.category === category);
}

// Get templates by platform
export function getTemplatesByPlatform(platform: string): PostTemplate[] {
  return postTemplates.filter(template => template.platforms.includes(platform));
}

// Get random template
export function getRandomTemplate(): PostTemplate {
  return postTemplates[Math.floor(Math.random() * postTemplates.length)];
}

// Search templates
export function searchTemplates(query: string): PostTemplate[] {
  const lowercaseQuery = query.toLowerCase();
  return postTemplates.filter(template => 
    template.title.toLowerCase().includes(lowercaseQuery) ||
    template.content.toLowerCase().includes(lowercaseQuery) ||
    template.category.toLowerCase().includes(lowercaseQuery) ||
    template.hashtags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
  );
}
