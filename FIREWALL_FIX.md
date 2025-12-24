# 🔧 Fixing Network Connection Issues

## Problem
You can access the server locally (`localhost:8000`) but others on your network get connection errors when trying to access `http://10.0.0.17:8000`.

## ✅ What's Working
- ✅ Server is running on port 8000
- ✅ Port is listening on all interfaces (0.0.0.0:8000)
- ✅ Local access works (localhost:8000)
- ✅ Someone at 10.0.0.21 tried to connect (visible in logs)

## ❌ The Issue
Windows Firewall is blocking incoming connections from other devices on your network.

## 🛠️ Solutions

### Option 1: Add Firewall Rule (Recommended)

**Run PowerShell as Administrator** and execute:

```powershell
New-NetFirewallRule -DisplayName "Python HTTP Server" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow
```

Or use the old command:
```cmd
netsh advfirewall firewall add rule name="Python Server 8000" dir=in action=allow protocol=TCP localport=8000
```

### Option 2: Temporarily Disable Firewall (Quick Test)

**⚠️ Not recommended for security, but good for testing:**

1. Open Windows Security
2. Go to "Firewall & network protection"
3. Click on your active network (Private/Domain)
4. Turn off "Windows Defender Firewall"
5. Test if others can connect
6. **Turn it back on** after testing

### Option 3: Allow Python Through Firewall (GUI Method)

1. Press `Win + R`, type `wf.msc`, press Enter
2. Click "Inbound Rules" on the left
3. Click "New Rule..." on the right
4. Select "Port" → Next
5. Select "TCP" and enter "8000" → Next
6. Select "Allow the connection" → Next
7. Check all profiles (Domain, Private, Public) → Next
8. Name it "Python HTTP Server" → Finish

### Option 4: Use a Different Server (Alternative)

If firewall issues persist, try using a different server that might have better firewall compatibility:

```bash
# Stop current server (Ctrl+C)

# Option A: Use http.server with specific binding
python -m http.server 8000 --bind 0.0.0.0

# Option B: Use a simple Node.js server (if you have Node)
npx http-server -p 8000

# Option C: Use PHP built-in server (if you have PHP)
php -S 0.0.0.0:8000
```

## 🧪 Testing After Fix

1. **From your computer:**
   - Open: `http://localhost:8000`
   - Should work ✅

2. **From another device on same WiFi:**
   - Open: `http://10.0.0.17:8000`
   - Should now work ✅

3. **Check server logs:**
   - You should see successful GET requests (200 status codes)
   - Not 400 errors or connection refused

## 📊 Verify Firewall Rule

After adding the rule, verify it exists:

```powershell
Get-NetFirewallRule -DisplayName "Python HTTP Server" | Select-Object DisplayName, Enabled, Direction, Action
```

## 🔍 Troubleshooting

**Still can't connect?**

1. **Check both devices are on same WiFi**
   ```powershell
   # On your PC, check network
   ipconfig
   ```

2. **Verify server is binding to all interfaces**
   ```powershell
   netstat -an | findstr :8000
   ```
   Should show: `0.0.0.0:8000` or `[::]:8000`

3. **Test from your phone's browser**
   - Connect phone to same WiFi
   - Open browser
   - Go to: `http://10.0.0.17:8000`

4. **Check Windows Firewall logs**
   ```powershell
   # Enable firewall logging
   Set-NetFirewallProfile -Profile Domain,Public,Private -LogBlocked True
   ```

## 🎯 Quick Fix Command

**Copy and paste this into PowerShell (Run as Administrator):**

```powershell
New-NetFirewallRule -DisplayName "Allow Python Port 8000" -Direction Inbound -LocalPort 8000 -Protocol TCP -Action Allow -Profile Any
```

Then test again from another device!

## ✅ Success Indicators

You'll know it's working when:
- No connection errors from other devices
- Server logs show successful requests (200 status)
- OmniMath app loads on other devices
- No firewall warnings

---

**Current Status:**
- Server: ✅ Running
- Local Access: ✅ Working
- Network Access: ❌ Blocked by Firewall
- **Next Step:** Add firewall rule using Option 1
