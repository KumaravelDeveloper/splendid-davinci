import { GoogleGenerativeAI } from '@google/generative-ai'
import { Transaction, Budget, AIFinancialInsights } from '../types'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || ''
export const isGeminiConfigured =
  apiKey !== '' &&
  !apiKey.includes('your-gemini-api-key')

const genAI = isGeminiConfigured ? new GoogleGenerativeAI(apiKey) : null

// Mock AI Engine for Offline/Unconfigured use
const generateOfflineMockInsights = (
  transactions: Transaction[],
  budgets: Budget[],
  userMessage?: string
): AIFinancialInsights => {
  const currentMonth = new Date().toISOString().substring(0, 7)
  const currentTransactions = transactions.filter(t => t.date.startsWith(currentMonth))
  
  const income = currentTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const expenses = currentTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const balance = income - expenses
  const savingsRate = income > 0 ? (balance / income) * 100 : 0

  // Category wise spend
  const categorySpends: Record<string, { name: string; amount: number }> = {}
  currentTransactions.filter(t => t.type === 'expense').forEach(t => {
    const catName = t.category?.name || 'Uncategorized'
    if (!categorySpends[catName]) {
      categorySpends[catName] = { name: catName, amount: 0 }
    }
    categorySpends[catName].amount += t.amount
  })

  const sortedSpends = Object.values(categorySpends).sort((a, b) => b.amount - a.amount)
  const topSpend = sortedSpends[0] || { name: 'None', amount: 0 }

  // Generate dynamic summaries
  let spendingSummary = `For this month, you have earned **$${income.toFixed(2)}** and spent **$${expenses.toFixed(2)}**, leaving a net balance of **$${balance.toFixed(2)}**. `
  if (savingsRate > 20) {
    spendingSummary += `Your savings rate is a healthy **${savingsRate.toFixed(1)}%**, which is above the recommended 20% threshold! `
  } else if (savingsRate > 0) {
    spendingSummary += `Your savings rate is **${savingsRate.toFixed(1)}%**. There is room to optimize your expenses to reach the recommended 20% target. `
  } else {
    spendingSummary += `Alert: You are spending more than you earn! Your net deficit is **$${Math.abs(balance).toFixed(2)}**. Let's look at where we can cut back. `
  }
  
  if (topSpend.amount > 0) {
    spendingSummary += `Your largest expense category is **${topSpend.name}** at **$${topSpend.amount.toFixed(2)}**.`
  }

  // Suggestions
  const savingsSuggestions: string[] = []
  if (topSpend.amount > 0 && topSpend.name !== 'Housing & Rent') {
    savingsSuggestions.push(
      `Optimize your spending in **${topSpend.name}**. Since this is your highest expense ($${topSpend.amount.toFixed(2)}), cutting it by 15% would save you **$${(topSpend.amount * 0.15).toFixed(2)}** next month.`
    )
  }
  
  // Find categories with no budgets
  const budgetedCatIds = budgets.map(b => b.category_id)
  const unbudgetedCats = transactions
    .filter(t => t.type === 'expense' && t.category_id && !budgetedCatIds.includes(t.category_id))
    .map(t => t.category?.name)
    .filter((value, index, self) => value && self.indexOf(value) === index)

  if (unbudgetedCats.length > 0) {
    savingsSuggestions.push(
      `Set limits for unmonitored categories: You have active expenses in **${unbudgetedCats.slice(0, 2).join(', ')}** without a budget. Setting caps here will prevent accidental spending leakages.`
    )
  }

  if (savingsRate < 20) {
    savingsSuggestions.push(
      "Automate a 10% 'Pay Yourself First' transfer on your salary day. Moving money to savings immediately reduces impulse spending capacity."
    )
  } else {
    savingsSuggestions.push(
      "Consider investing your surplus balance. Since you have a strong savings rate, placing your idle cash into an index fund or high-yield savings account will compound your wealth."
    )
  }

  // Overspending Alerts
  const overspendingAlerts: string[] = []
  budgets.forEach(b => {
    const spent = b.spent || 0
    const limit = b.limit_amount
    const percent = (spent / limit) * 100
    const catName = b.category?.name || 'Category'

    if (spent > limit) {
      overspendingAlerts.push(
        `Critical: **${catName}** budget exceeded! Spent **$${spent.toFixed(2)}** of your **$${limit.toFixed(2)}** limit (Exceeded by $${(spent - limit).toFixed(2)}).`
      )
    } else if (percent >= 80) {
      overspendingAlerts.push(
        `Warning: **${catName}** budget is near limit. Spent **$${spent.toFixed(2)}** of **$${limit.toFixed(2)}** (${percent.toFixed(1)}%).`
      )
    }
  })

  if (expenses > income) {
    overspendingAlerts.push(
      `Critical: Monthly expenses ($${expenses.toFixed(2)}) exceed total income ($${income.toFixed(2)}). You are running a cash deficit.`
    )
  }

  if (overspendingAlerts.length === 0) {
    overspendingAlerts.push("Excellent status: None of your active budgets have exceeded the 80% warning threshold this month.")
  }

  // Smart Budget Guidelines
  const smartBudgetGuidelines: string[] = []
  
  // Recommend limits based on category historical spending
  const grocerySpend = categorySpends['Groceries']?.amount || 0
  if (grocerySpend > 0) {
    smartBudgetGuidelines.push(
      `Recommended Groceries Budget: Set to **$${(grocerySpend * 0.9).toFixed(0)}** (Current spend: $${grocerySpend.toFixed(2)}). A 10% reduction is achievable through meal planning and bulk shopping.`
    )
  } else {
    smartBudgetGuidelines.push("Recommended Groceries Budget: Set to **$400/month** for a balanced individual grocery budget baseline.")
  }

  const diningSpend = categorySpends['Dining Out']?.amount || 0
  if (diningSpend > 150) {
    smartBudgetGuidelines.push(
      `Recommended Dining Out Budget: Cap at **$${(diningSpend * 0.7).toFixed(0)}/month** (Current spend: $${diningSpend.toFixed(2)}). Trimming dining out by 30% and replacing with home cooking yields major savings.`
    )
  } else {
    smartBudgetGuidelines.push("Recommended Entertainment/Dining Budget: Set a cap of **$150/month** to allow social spending while staying controlled.")
  }

  smartBudgetGuidelines.push("50/30/20 Rule recommendation: Target allocating $2,600 to Needs, $1,560 to Wants, and $1,040 to Savings & Debt repayment based on your $5,200 Salary.")

  // If there's a custom query message, prepend a simulated answer to the summary
  if (userMessage) {
    let customAnswer = `*AI Answer to: "${userMessage}"*\n\n`
    const lowerMessage = userMessage.toLowerCase()
    
    if (lowerMessage.includes('rent') || lowerMessage.includes('housing')) {
      customAnswer += `Your rent is $1400.00, which takes up about ${(1400 / income * 100).toFixed(1)}% of your salary. This is within the standard 30% affordability rule.`
    } else if (lowerMessage.includes('saving') || lowerMessage.includes('save')) {
      customAnswer += `To increase savings, target your top discretionary category: **${topSpend.name}** ($${topSpend.amount.toFixed(2)}). Shifting 20% of wants to savings would yield an extra $${(expenses * 0.1).toFixed(2)} monthly.`
    } else if (lowerMessage.includes('grocery') || lowerMessage.includes('groceries')) {
      const groceryLimit = budgets.find(b => b.category?.name === 'Groceries')?.limit_amount || 0
      customAnswer += `You spent $${grocerySpend.toFixed(2)} on Groceries this month against a limit of $${groceryLimit.toFixed(2)}. ${grocerySpend > groceryLimit ? 'You are over budget!' : 'You still have some budget remaining.'}`
    } else {
      customAnswer += `Analyzing your transaction logs... Your cashflow is currently positive with a surplus of $${balance.toFixed(2)}. I recommend maintaining your budget limits and routing Freelance income ($850.00) straight to high-yield investments.`
    }
    
    spendingSummary = `${customAnswer}\n\n---\n\n**Standard Financial Diagnostics:**\n\n${spendingSummary}`
  }

  return {
    spendingSummary,
    savingsSuggestions,
    overspendingAlerts,
    smartBudgetGuidelines,
    timestamp: new Date().toISOString()
  }
}

export const aiService = {
  // Generate structured financial analysis
  getFinancialAnalysis: async (
    transactions: Transaction[],
    budgets: Budget[],
    customAPIKey?: string // Let users provide a key in settings for client-side override
  ): Promise<AIFinancialInsights> => {
    // Determine which key to use (env or client-side override)
    const effectiveKey = customAPIKey || apiKey
    const hasKey = effectiveKey && !effectiveKey.includes('your-gemini-api-key')

    if (!hasKey) {
      // Simulate network delay and return offline calculations
      await new Promise(resolve => setTimeout(resolve, 1500))
      return generateOfflineMockInsights(transactions, budgets)
    }

    try {
      const activeGenAI = new GoogleGenerativeAI(effectiveKey)
      const model = activeGenAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

      // Simplify transaction payload to reduce token count
      const transactionSummary = transactions.map(t => ({
        date: t.date,
        type: t.type,
        amount: t.amount,
        category: t.category?.name || 'Uncategorized',
        description: t.description
      }))

      const budgetSummary = budgets.map(b => ({
        category: b.category?.name || 'Overall',
        limit: b.limit_amount,
        spent: b.spent || 0
      }))

      const prompt = `
        You are an expert personal finance advisor and AI wealth strategist. Analyze the user's spending data and provide a detailed financial assessment.
        
        USER DATA:
        - Transactions list: ${JSON.stringify(transactionSummary)}
        - Budgets list: ${JSON.stringify(budgetSummary)}
        - Current Date context: July 2026

        Return ONLY a JSON object that matches the following TypeScript structure:
        {
          "spendingSummary": "A concise paragraph summarizing cash flow (income vs expense), savings rate, net balance, and largest expenditure categories. Use markdown bolding **text** to highlight numbers.",
          "savingsSuggestions": ["3 actionable and specific ways this user can save money next month based on their data"],
          "overspendingAlerts": ["Alerts for any category where they spent > 80% of budget or exceeded income. If clean, state that budgets are healthy"],
          "smartBudgetGuidelines": ["Suggest 3 budget limit targets for categories based on spending history (e.g. recommend capping Groceries to X)"]
        }

        Do NOT include any markdown code blocks, backticks, or other text outside the JSON object. Return the raw JSON string only.
      `

      const result = await model.generateContent(prompt)
      const responseText = result.response.text().trim()
      
      // Clean up response if the model accidentally outputted markdown backticks
      const cleanJson = responseText
        .replace(/^```json/i, '')
        .replace(/^```/, '')
        .replace(/```$/, '')
        .trim()

      const parsed: any = JSON.parse(cleanJson)
      return {
        spendingSummary: parsed.spendingSummary || 'Failed to generate summary.',
        savingsSuggestions: parsed.savingsSuggestions || [],
        overspendingAlerts: parsed.overspendingAlerts || [],
        smartBudgetGuidelines: parsed.smartBudgetGuidelines || [],
        timestamp: new Date().toISOString()
      }
    } catch (err) {
      console.error("Gemini AI API Error: ", err)
      // Graceful fallback to mock engine
      return generateOfflineMockInsights(transactions, budgets)
    }
  },

  // Free-form conversational assistant
  askFinancialAssistant: async (
    userMessage: string,
    transactions: Transaction[],
    budgets: Budget[],
    customAPIKey?: string
  ): Promise<string> => {
    const effectiveKey = customAPIKey || apiKey
    const hasKey = effectiveKey && !effectiveKey.includes('your-gemini-api-key')

    if (!hasKey) {
      // Simulate delay and return offline mock response
      await new Promise(resolve => setTimeout(resolve, 1200))
      const insights = generateOfflineMockInsights(transactions, budgets, userMessage)
      // Extract the custom answer prepended inside spendingSummary
      const parts = insights.spendingSummary.split('---\n\n**Standard Financial Diagnostics:**')
      return parts[0].replace(/^\*AI Answer to: ".*"\*\n\n/, '').trim()
    }

    try {
      const activeGenAI = new GoogleGenerativeAI(effectiveKey)
      const model = activeGenAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

      const transactionSummary = transactions.slice(0, 40).map(t => ({
        date: t.date,
        type: t.type,
        amount: t.amount,
        category: t.category?.name || 'Uncategorized',
        description: t.description
      }))

      const budgetSummary = budgets.map(b => ({
        category: b.category?.name || 'Overall',
        limit: b.limit_amount,
        spent: b.spent || 0
      }))

      const prompt = `
        You are "Finity", an intelligent and empathetic AI Personal Finance & Wealth Coach. The user is asking you a question about their finances.
        
        USER DATA:
        - Last 40 Transactions: ${JSON.stringify(transactionSummary)}
        - Active Budgets: ${JSON.stringify(budgetSummary)}
        - Current Date Context: July 2026
        
        USER'S QUESTION:
        "${userMessage}"
        
        Provide a helpful, precise, and financially sound response. Ground your response in the user's transaction data (refer directly to specific categories or amounts from their logs if relevant). Limit your response to 2-3 short, highly legible paragraphs. Use markdown formatting.
      `

      const result = await model.generateContent(prompt)
      return result.response.text().trim()
    } catch (err: any) {
      console.error("Gemini AI Chat Error: ", err)
      return `I encountered an issue connecting to the Gemini AI server. Here is my offline analysis: Based on your current transactions, your net savings balance is $${(
        transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0) -
        transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
      ).toFixed(2)}. Make sure to configure a valid API key in Settings to unlock the live chat capability.`
    }
  }
}
