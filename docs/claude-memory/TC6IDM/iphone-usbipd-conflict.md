---
name: iphone-usbipd-conflict
description: "CopyTrans can't see the iPhone while usbipd has it force-bound for WSL; unbind as admin to fix"
metadata:
  type: reference
---

On the owner's laptop the iPhone (USB 05ac:12a8) gets force-bound by usbipd-win for WSL iOS builds (the `mmp-ios-windows` skill). While `usbipd list` shows it "Shared (forced)", Windows only sees the phone over Bluetooth, so CopyTrans and Apple Devices find nothing.

The fix needs an admin PowerShell: `usbipd unbind --busid <id>`, then replug the phone. To give it back to WSL: `usbipd bind --busid <id> --force`. The bus id was 2-1 on 2026-12-19; it changes with the port. Related: [[aac-m4a-works-on-iphone]].
