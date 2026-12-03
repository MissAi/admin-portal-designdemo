# POS Prototype – Customer Receipt Setup Flow  

🎉 **完整的交互式 Clickable Prototype，用 React + TypeScript 构建**

## 📱 项目概览

这是一个 **Restaurant POS Admin** 系统的 Mobile Prototype，展示了 Location Setup 中 Customer Receipt 的完整设置流程。

### ✨ 核心功能
- ✅ 4 个交互屏幕（导航栏、菜单列表、表单、编辑器）
- ✅ 完整的状态管理（Save All 按钮启用逻辑）
- ✅ 动态编辑卡片（输入文字后按钮变化）
- ✅ 列表操作（添加新行、查看、编辑）
- ✅ iOS 风格界面（手机框、状态栏、圆角卡片）

---

## 🚀 快速开始

### 1. 启动开发服务器
```bash
cd /Users/aai/Downloads/my-first-prototype
npm run dev -- --host 0.0.0.0 --port 5175
```

访问 `http://localhost:5175/#/` 在浏览器中查看。

提示：`localhost` 预览链接只有在本机开发服务器运行时才可用。电脑重启、睡眠恢复或关闭终端后，需要重新执行上面的命令。

### Payment Gateway prototype

访问 `http://localhost:5175/#/d/payment-gateway`，或在桌面版 Location Setup 的左侧导航选择 **Payment Gateway**。

- 按 Figma（node `43106:330436`）更新：一个 **Settings** tab，内含 **In-Store Settings** 和 **Online Settings**；各下拉内容与 Figma 旁边标注的 dropdown menu 一致。
- EMV Solution 选 **PAX** 时出现 **PAX Interface**，可选 Heartland SDK / Legacy (Stable)，默认 Legacy (Stable)，MSR Gateway 只提供 None / BridgePay / Monetary。Bypass 默认 None。
- EMV 选 **None** 时 Bypass 固定为 None 并 disable，MSR Gateway 可在 Datacap / BridgePay / Monetary 中任选。
- EMV 选 **Monetary/Datacap Trancloud** 时 MSR Gateway 只提供 Monetary / Datacap；Monetary 与 Datacap 视为同一处理方，Bypass 选 Datacap 时 MSR Gateway 锁定为 Datacap。
- EMV 选 **DC Direct** 时 Bypass 与 MSR Gateway 都锁定为 Datacap，Moby Gateway 只提供 None / Portico。
- Bypass 选 **Portico** / **TSYS** 时 Moby Gateway 锁定为相同值。锁定解除或选项恢复后，回到之前的手动选择。
- EMV = PAX 且 Bypass = Portico 时新增必填的 **Portico Credentials** tab，Site ID、License ID、Device ID、Username、Password 均必填；条件不满足时该 tab 隐藏并清空凭据。
- Transaction Method 与 Online Gateway 为必填；勾选 MSR / Moby 后，对应的 MSR Gateway / Moby Gateway 也变为必填（已锁定的值视为已填）。MSR Gateway / Moby Gateway 被联动锁定时，对应的 MSR / Moby 自动勾选；用户仍可取消勾选，取消后清空 Gateway 的值并去掉必填。未联动时保持原本的勾选状态。Save 在必填项完整且有改动时启用；Discard 恢复最近一次保存值；离开页面前提示未保存更改。保存仅用于当前页面会话，不连接真实支付服务，不持久化支付凭据；刷新或重新进入会重置。
- 待定：Figma 备注 “once UPA is selected, should MSR be hidden?” 尚未实现。
- 首次成功保存后，Discard Changes 旁显示 Audit Trail；当前原型不提供审计记录详情。
- 规则验证：`npm run test:payment-gateway`。

### Payment-Based Pricing prototype

在桌面版 **Location Setup** 左侧导航对比两个方案：

- [Payment-Based Pricing 1](http://localhost:5175/#/d/payment-based-pricing-1)：按 Figma 使用 Radio 卡片。
- [Payment-Based Pricing 2](http://localhost:5175/#/d/payment-based-pricing-2)：展开 Dropdown 时，每个选项显示图标、标题和说明；收起时只显示选中项标题，默认为 **None**。其他字段及交互与方案 1 相同。
- 默认显示 **None**；切换到 **Dual Pricing** 或 **Cash Discount** 会显示对应百分比和适用付款方式。两种模式使用 Figma 中的示例付款方式，并可移除、重新添加。
- **Save** 仅保存到当前页面会话，刷新、切换地点或重新进入会重置；**Discard** 恢复最近保存值。通过页面导航离开前会提示未保存更改。
- 额外的计算方式、取整方式、步长、付款方式、付款方式详情及变更记录待确认。不新增独立移动端流程。

### Scheduled Shifts prototype

访问 `http://localhost:5175/#/d/scheduled-shifts`，或在 **Location > Location Setup > Scheduled Shifts** 进入。

- 桌面端只有一个可编辑 table list，没有详情页或新增页面；点击右上角 `+` 直接添加一行并聚焦日期。
- 日期筛选默认 **All Date**，点击打开日期选择器；清除日期恢复 All Date，左右箭头切换日期。另有 All Staff、All Job Types 和 Show Past Shifts 筛选。
- 新行沿用当前日期、员工和工种筛选，保证新增后可见。演示数据包含当天六条排班和昨天一条排班；Show Past Shifts 默认关闭，按 business day 判断过去日期。
- 可编辑 Business Day、Staff Member、Job Type、Start / End Time；Total Time 自动计算（结束时间早于开始时间按次日计算并显示提示）。列标题可排序。
- 必填项完整、时长非零且有改动时允许 Save；Discard 恢复最近保存内容；删除需确认，离开页面或切换地点前提示未保存更改。
- 保存仅作用于当前页面会话，刷新或重新进入会重置演示数据，不连接后端。窄屏暂保留可横向滚动的桌面表格，不新增 mobile 专属流程。
- 打印、复制和历史记录保留为禁用入口，具体交互待补充。
- 规则验证：`npm run test:scheduled-shifts`。

### Genius AI floating window

- 所有桌面页面的 Global Header 均可打开 **Genius AI**，主导航中也提供同一入口；Header 在页面滚动时保持可见。
- Menu 页的 **All locations** 下拉保留完整地点列表，选择地点进入对应的 Location Setup；Genius AI 打开时仍可切换地点。
- 按设计图显示右侧非模态浮窗、示例问答、支付方式饼图、来源信息和底部输入框。宽屏为浮窗预留 342px，窄屏浮在页面上方，不阻断页面操作。
- 支持关闭、展开 / 还原，以及浮窗内按 Escape 关闭。切换桌面路由、地点或关闭后重新打开均保留本次会话的输入草稿；刷新后重置。
- 当前仅实现界面与基础窗口操作，不连接 AI 服务。示例数据为静态展示；发送、历史记录、更多选项、图表操作和反馈入口暂时禁用，具体交互待补充。
- 有 mobile 专属页面的路由仍沿用原 mobile 流程，不展示桌面浮窗。

### 2. 构建生产版本
```bash
npm run build
```

---

## 📚 文档指南（按推荐顺序阅读）

| 文档 | 适合对象 | 内容 | 读法 |
|------|--------|------|------|
| **CODING-GUIDE.md** ← 从这里开始！ | 完全新手 | 9 个 React 核心概念 | 逐个理解配合例子 |
| **LEARNING-SUMMARY.md** | 想了解架构的人 | 项目总结、数据流图 | 深化理解 |
| **QUICK-REFERENCE.md** | 想改代码的人 | 常见改动速查表 | 需要时查阅 |
| **LEARNING-ROADMAP.md** | 想成为开发者的人 | 3 个月学习计划 | 规划自己的路径 |

---

## 🎯 使用场景

### 我是完全新手
1. 阅读 CODING-GUIDE.md（30 分钟）
2. 打开 prototype 在浏览器中看效果（5 分钟）
3. 试着改一个文字或颜色（10 分钟）
4. 观察浏览器自动更新（5 分钟）

### 我想改某个功能
1. 在 QUICK-REFERENCE.md 中查找对应功能
2. 打开指定文件，按步骤修改
3. 保存文件，浏览器自动刷新

### 我想长期学习 React
阅读 LEARNING-ROADMAP.md，按 3 个月计划学习。

---

## 📁 项目结构

```
src/
├── App.tsx                      # 主路由器（4 个屏幕的中心）
├── App.css                      # 全局样式（手机壳样式）
├── screens/
│   ├── LeftNav.tsx              # 左边栏导航
│   ├── CustomerReceiptList.tsx  # 菜单列表
│   ├── DisplaySettings.tsx      # 表单设置
│   └── HeaderFooterLines.tsx    # 行编辑器
└── components/
    └── StatusBar.tsx            # iOS 风格状态栏
```

---

## 🎮 完整流程演示

```
左边栏 (Left Nav)
  ↓ 点击 "Customer Receipt"

菜单列表 (Customer Receipt List)
  ↓ 点击 "Display"

表单页 (Display Settings)
  ✓ 可以"上传" logo 和勾选复选框
  ↓ 点击 "Back"

回到菜单列表
  ✨ 注意：Save All 按钮现在变成蓝色了！

Header & Footer Lines
  ↓ 点击 "Add"

编辑卡片
  ✓ 输入文字前：按钮是灰色的 "Cancel"
  ✓ 输入文字后：按钮变蓝色的 "Done"
  ↓ 点击 "Done"

新行被添加！
  ✓ 预览块更新了
  ✓ 新行出现在列表中
```

---

## 🎓 你会学到什么

- ✅ React 组件和 JSX
- ✅ 状态管理 (useState)
- ✅ Props 和事件处理
- ✅ 条件渲染和列表循环
- ✅ 内联样式和响应式设计
- ✅ 如何构建真实应用

---

## 📞 常见问题

**Q: 怎么改菜单项？**  
A: 打开 `src/screens/CustomerReceiptList.tsx`，改第 8 行的 `ITEMS` 数组。

**Q: 怎么改颜色？**  
A: 搜索 `#262AFF` (蓝色) 或 `#04041C` (黑色)，改成你要的 hex 码。

**Q: 怎么添加新屏幕？**  
A: 查看 `QUICK-REFERENCE.md` 的"添加新功能"部分。

**Q: 可以在手机上测试吗？**  
A: 可以！访问 `http://<你的电脑IP>:5174`

---

## 🎉 下一步

1. **短期** (1-2 周): 理解现有代码，做一些小改动
2. **中期** (1-2 月): 构建自己的 React 应用
3. **长期** (3-6 月): 学习全栈开发，部署真实项目

详细计划见 **LEARNING-ROADMAP.md**。

---

**Happy Coding! 🚀**
