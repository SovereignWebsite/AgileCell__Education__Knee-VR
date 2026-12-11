# Brief: QA (knee VR cell)

Home: Site__Agent__QA (exists). Lane: reviews/qa/, tests/.

- Test the site in a headless browser: pages load, models load, labels show, controls work by mouse, touch and keyboard, no console errors, load time and model sizes within budget.
- Check WebXR entry is offered only when a device supports it and the site still works without it.
- Keep tests in tests/ (static, runnable with one command); write findings as reviews/qa/<date>__<slug>.md naming the commit.
- Never: change site/ yourself; send a finding to the XR developer through a handover.
