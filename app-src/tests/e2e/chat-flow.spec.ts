import { test, expect } from '@playwright/test'

test.describe('AI Chat Application', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should redirect to chat page from home', async ({ page }) => {
    await expect(page).toHaveURL(/.*\/chat/)
  })

  test('should display chat interface', async ({ page }) => {
    await page.goto('/chat')
    
    // Check if main elements are present
    await expect(page.locator('text=AI Chat')).toBeVisible()
    await expect(page.locator('select')).toBeVisible() // Model selector
    await expect(page.locator('input[placeholder*="Type a message"]')).toBeVisible()
    await expect(page.locator('button:has-text("Send")')).toBeVisible()
  })

  test('should show dummy response when no API key', async ({ page }) => {
    await page.goto('/chat')
    
    // Type a message
    const messageInput = page.locator('input[placeholder*="Type a message"]')
    await messageInput.fill('Hello, can you help me?')
    
    // Click send
    const sendButton = page.locator('button:has-text("Send")')
    await sendButton.click()
    
    // Should see dummy response
    await expect(page.locator('text=Message received! Plug in an API key to start chatting.')).toBeVisible({
      timeout: 10000
    })
  })

  test('should handle model selection', async ({ page }) => {
    await page.goto('/chat')
    
    const modelSelector = page.locator('select')
    
    // Default should be GPT-4
    await expect(modelSelector).toHaveValue('gpt-4')
    
    // Change to GPT-3.5 Turbo
    await modelSelector.selectOption('gpt-3.5-turbo')
    await expect(modelSelector).toHaveValue('gpt-3.5-turbo')
    
    // Change to GPT-4o
    await modelSelector.selectOption('gpt-4o')
    await expect(modelSelector).toHaveValue('gpt-4o')
  })

  test('should show conversations sidebar', async ({ page }) => {
    await page.goto('/chat')
    
    await expect(page.locator('text=Conversations')).toBeVisible()
    await expect(page.locator('text=Coming soon...')).toBeVisible()
  })

  test('should display header controls', async ({ page }) => {
    await page.goto('/chat')
    
    // Check header buttons
    await expect(page.locator('button[aria-label="Settings"]')).toBeVisible()
    await expect(page.locator('button[aria-label="Toggle theme"]')).toBeVisible()
    await expect(page.locator('button[aria-label="Profile"]')).toBeVisible()
  })

  test('should handle keyboard shortcuts', async ({ page }) => {
    await page.goto('/chat')
    
    const messageInput = page.locator('input[placeholder*="Type a message"]')
    await messageInput.fill('Test message')
    
    // Press Enter to send
    await messageInput.press('Enter')
    
    // Should see response (dummy message)
    await expect(page.locator('text=Message received!')).toBeVisible({
      timeout: 10000
    })
  })

  test('should be mobile responsive', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/chat')
    
    // Interface should still be accessible
    await expect(page.locator('text=AI Chat')).toBeVisible()
    await expect(page.locator('input[placeholder*="Type a message"]')).toBeVisible()
    await expect(page.locator('button:has-text("Send")')).toBeVisible()
    
    // Sidebar might be hidden or collapsed on mobile
    // but conversations title should still be findable
    await expect(page.locator('text=Conversations')).toBeVisible()
  })

  test('should handle empty message gracefully', async ({ page }) => {
    await page.goto('/chat')
    
    const sendButton = page.locator('button:has-text("Send")')
    
    // Send button should be disabled when input is empty
    await expect(sendButton).toBeDisabled()
  })

  test('should display message after typing', async ({ page }) => {
    await page.goto('/chat')
    
    const messageInput = page.locator('input[placeholder*="Type a message"]')
    const sendButton = page.locator('button:has-text("Send")')
    
    // Initially disabled
    await expect(sendButton).toBeDisabled()
    
    // Type message
    await messageInput.fill('Hello')
    
    // Should be enabled now
    await expect(sendButton).toBeEnabled()
    
    // Clear message
    await messageInput.fill('')
    
    // Should be disabled again
    await expect(sendButton).toBeDisabled()
  })

  test('should handle API errors gracefully', async ({ page }) => {
    await page.goto('/chat')
    
    // Mock API to return error
    await page.route('/api/chat', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal server error' })
      })
    })
    
    const messageInput = page.locator('input[placeholder*="Type a message"]')
    await messageInput.fill('Test error handling')
    
    const sendButton = page.locator('button:has-text("Send")')
    await sendButton.click()
    
    // Should handle error gracefully - exact behavior depends on implementation
    // At minimum, the app should not crash
    await expect(page.locator('text=AI Chat')).toBeVisible()
  })
})