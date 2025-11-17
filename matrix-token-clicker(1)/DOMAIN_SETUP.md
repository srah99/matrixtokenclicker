# Custom Domain Setup Guide

## Setting Up www.kitchencattechnologies.net with Manus

This guide will help you connect your Freename domain **www.kitchencattechnologies.net** to your Matrix Token Clicker / Space Lucky Cat website hosted on Manus.

---

## Step 1: Access Manus Domain Settings

1. Open your Manus project dashboard
2. Click on the **Settings** icon in the top-right corner
3. Navigate to **Domains** in the left sidebar

---

## Step 2: Add Your Custom Domain

1. In the Domains panel, click **"Add Custom Domain"**
2. Enter your domain: `www.kitchencattechnologies.net`
3. Click **"Add Domain"**
4. Manus will provide you with DNS configuration details

---

## Step 3: Configure DNS Records in Freename

You'll need to configure your Freename domain's DNS settings to point to your Manus hosting. Manus will provide specific values, but the general setup is:

### Option A: CNAME Record (Recommended)
If Manus provides a CNAME target:

```
Type: CNAME
Name: www
Target: [provided by Manus, e.g., your-project.manus.space]
TTL: 3600 (or Auto)
```

### Option B: A Record
If Manus provides an IP address:

```
Type: A
Name: www
Value: [IP address provided by Manus]
TTL: 3600 (or Auto)
```

### Root Domain (Optional)
If you want to use `kitchencattechnologies.net` (without www):

```
Type: A or ALIAS
Name: @ (or leave blank)
Value: [provided by Manus]
TTL: 3600
```

---

## Step 4: Configure Freename DNS

### Accessing Freename DNS Settings:

1. Log in to your Freename account at https://freename.io
2. Navigate to **My Domains**
3. Select **kitchencattechnologies.net**
4. Click on **DNS Management** or **DNS Records**

### Adding the Records:

1. Click **"Add Record"** or **"Add DNS Record"**
2. Enter the values from Step 3 (as provided by Manus)
3. Save the changes

---

## Step 5: SSL Certificate

Manus automatically provisions SSL certificates for custom domains using Let's Encrypt. This process typically takes:

- **5-15 minutes** after DNS propagation
- You'll see the status in the Manus Domains panel
- Once complete, your site will be accessible via HTTPS

---

## Step 6: Verify the Connection

### DNS Propagation Check:
DNS changes can take **15 minutes to 48 hours** to fully propagate worldwide. You can check the status using:

- **Online Tools**: 
  - https://dnschecker.org
  - https://www.whatsmydns.net
  
- **Command Line**:
  ```bash
  # Check CNAME record
  nslookup www.kitchencattechnologies.net
  
  # Or use dig
  dig www.kitchencattechnologies.net
  ```

### Test Your Website:
Once DNS has propagated:
1. Visit https://www.kitchencattechnologies.net
2. You should see your Matrix Token Clicker / Space Lucky Cat game
3. Verify that HTTPS is working (look for the padlock icon)

---

## Troubleshooting

### Common Issues:

**1. Domain not resolving**
- Wait longer for DNS propagation (up to 48 hours)
- Verify DNS records are correctly entered in Freename
- Check for typos in the domain name

**2. SSL Certificate not issued**
- Ensure DNS is fully propagated first
- Check that your domain points to the correct Manus target
- Wait 15-30 minutes after DNS propagation completes

**3. "Site not found" or 404 errors**
- Verify the domain is added in Manus Settings → Domains
- Check that the domain status shows as "Active" in Manus
- Ensure your Manus project is published (not just in development mode)

**4. Mixed content warnings**
- Ensure all assets (images, scripts) use HTTPS URLs
- Check browser console for specific errors

---

## Web3 Domain Considerations

Since **kitchencattechnologies.net** is a Freename (Web3) domain, be aware:

### Browser Compatibility:
- **Traditional browsers** (Chrome, Firefox, Safari, Edge) will work if DNS is properly configured
- Some users may need Web3 browser extensions for certain Freename TLDs
- Your `.net` TLD should work universally without special extensions

### DNS Resolution:
- Freename domains use both traditional DNS and blockchain-based resolution
- Ensure you've configured **traditional DNS records** (not just blockchain records)
- This ensures maximum compatibility across all browsers

---

## Alternative: Keep Both Domains

You can run your website on **both** domains simultaneously:

1. **Primary**: `www.kitchencattechnologies.net` (custom domain)
2. **Fallback**: `[your-project].manus.space` (default Manus domain)

Both will point to the same website. This is useful for:
- Testing before fully switching to custom domain
- Providing a backup URL
- Ensuring accessibility if DNS issues occur

---

## Updating Domain in Your Application

If you want to update branding or references in your code:

### Update Environment Variables:
The domain is automatically handled by Manus, but you can update display names:

1. Go to **Settings → General** in Manus dashboard
2. Update **Website Name** to "Kitchen Cat Technologies"
3. This updates the `VITE_APP_TITLE` environment variable

### Update Logo/Branding:
To match your new domain branding:

1. Replace logo in `client/src/const.ts`:
   ```typescript
   export const APP_LOGO = "/your-new-logo.png";
   ```

2. Upload your logo to `client/public/` directory

3. Update favicon in **Settings → General → Favicon** in Manus dashboard

---

## Support

If you encounter issues:

1. **Manus Support**: Check the Manus documentation or submit a support request at https://help.manus.im
2. **Freename Support**: Contact Freename support for DNS-specific issues
3. **DNS Tools**: Use online DNS checkers to verify your configuration

---

## Summary Checklist

- [ ] Add custom domain in Manus Settings → Domains
- [ ] Note the DNS configuration provided by Manus
- [ ] Configure CNAME or A record in Freename DNS settings
- [ ] Wait for DNS propagation (15 min - 48 hours)
- [ ] Verify SSL certificate is issued
- [ ] Test website at https://www.kitchencattechnologies.net
- [ ] Update branding/logo if desired
- [ ] Celebrate your custom domain! 🎉

---

**Note**: Keep your default Manus domain (`*.manus.space`) active as a backup until you've fully verified the custom domain is working correctly.
