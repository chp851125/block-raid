# 進度

- [x] 1. setup：CLAUDE.md、骨架、自動部署
- [ ] 2. board-core：單人盤面與手感
- [ ] 3. boss-core：傷害、BOSS 攻擊、垃圾行與炸彈
- [ ] 4. online：房號密碼與同步、房主繼承
- [ ] 5. rescue：倒地與救援
- [ ] 6. aggro-scaling：仇恨 AI 與 HP 倍率
- [ ] 7. modes：關卡、挑戰、爬塔
- [ ] 8. skills：8 位角色技能
- [ ] 9. shop：道具、外觀、存檔
- [ ] 10. polish：結算、美化、音效、README
- [ ] 11. check：逐條對照規格

## 決定與原因
- **Phaser 鎖定 3.90.0**：規格指定 Phaser 3，npm latest 已是 4.x。
- **連線層沿用 bubble-town-wash 的做法**，但那邊房主離開會關房，這裡改成依加入順序繼承。
