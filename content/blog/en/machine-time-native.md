---
title: "AI Works at Machine Speed, Yet Gave Itself a Human Schedule"
date: "2026-11-12"
description: "AI works at machine speed, yet still gives itself a human schedule. I look at why this happens, what is really worth waiting for, and a prompt you can use."
tags: ["AI Agent", "Machine-Time Native", "Task Planning"]
series: "people-and-orgs"
section: "writing"
originalUrl: "https://darrensu101.substack.com/p/ai-works-at-machine-speed-yet-gave"
---

The recent wave of Personal Agent has brought back some of the feeling I had when I was tinkering with OpenClaw.

Especially recently, while using Grok bot to coordinate agents, I ran into a problem that keeps appearing across all kinds of AI tools:

**AI really likes to schedule its own work according to the rhythms of a human team.**

For example, if you ask an agent to plan a project, it can easily produce a plan like this:

> Complete requirements research in week one, settle on the plan in week two, develop in week three, and test and deliver in week four.

Every time I see a schedule like this, it drives me a bit crazy. A lot of the work could clearly be done now. Why does it have to be scheduled several weeks later?

If the goal is clear, and the tools and permissions are in place, AI can produce a first version of many tasks in tens of minutes or a few hours. Why does the plan have to wait until week two, and development until week three?

And this isn’t only about development work. The same kind of problem often shows up in marketing, content production, and market research as well.

Work that could have moved forward continuously gets spread by the agent across a schedule that spans several weeks. That seriously affects the efficiency of self-running operations.

**AI already has an execution speed different from people’s, but the way it plans work still seems stuck in the era of human teams.**

## 1. When a wrong time estimate becomes the actual work schedule

There are actually two different problems here.

**The first is an inaccurate estimate.**

Suppose an agent tells me a task will take two weeks, but it actually finishes in three hours.

That certainly means its estimate was inaccurate. But as long as it keeps moving forward based on actual progress, the work can still be finished early.

In this case, what mainly needs to be solved is how to help AI understand its own execution capabilities more accurately.

**The second is when a wrong estimate starts to affect how the work moves forward.**

The agent makes a two-week plan, and the person accepts it. After that, the work starts to follow this arrangement.

The first stage is clearly already done, yet the next task is still written under “next week’s work plan.”

If no one asks again, work that could have moved forward immediately may be delayed because of a date in the plan.

**The first kind of problem affects expectations. The second affects real productivity.**

I don’t want to have to remind and chase the agent every time: “This can be done now. Why wait until next week?”

And I certainly don’t want a large number of tasks that are already ready to be executed to sit idle just because I didn’t check the plan in time.

## 2. What exactly is the agent waiting for?

In an earlier essay, [Managing 31 AI Employees Changed How I Understand Management](/en/blog/managing-31-ai-employees), I mentioned a finding:

After AI appeared, organizational structure will gradually become an hourglass. **At the top is a continuous flow of ideas and goals. At the bottom is AI execution capacity that keeps getting stronger and easier to scale. And the place that narrows in the middle turns out to be people.**

Human energy, attention, and decision-making efficiency may become the bottleneck that limits how the whole system runs.

In the actual process of managing agents, some tasks do need to wait for feedback.

For example, whether to spend money, whether to allow a launch, or whether a piece of content can be published—these things involve risk and responsibility, and still need a person to judge. There is also some work that really does need to wait for data from the real world as feedback.

After a piece of content is published, how do readership and conversion rates change? After a product goes live, are users actually willing to use it? These results will not appear immediately just because AI executes faster.

So I have started trying to divide time at work into three kinds:

- **Time for machine execution:** Research, analysis, development, writing, testing, and other work that AI can complete directly should be arranged according to its actual execution capabilities.

- **Time for human decisions:** For matters that need approval or judgment, the agent should clearly tell the person what decision is missing now and what risks are involved.

- **Time for real-world feedback:** When it is necessary to wait for results from users, the market, or an external system, the agent should explain what it is observing, and what conditions need to appear before it can continue.

These three kinds of time are completely different in nature.

But if an agent simply says, in a vague way, “continue next week,” I can’t tell:

Does it still have unfinished work? Is it waiting for me to make a decision? Is it waiting for market feedback? Or is it stuck at some step?

This makes the whole process of working together very unsmooth.

It should have been AI moving the work forward proactively, with people stepping in only when necessary. Instead, it becomes a person constantly checking, urging, and rearranging the AI.

**A good agent work plan should not be a static schedule, and still less a black box. I need to know what it has already completed, where it is stuck now, and what the next step is actually waiting for. It should be a process that changes dynamically.**

Of course, automatic scheduling and continuous operation are another question. But even if an agent already has the ability to execute autonomously, if the original plan already contains a lot of unnecessary waiting, the whole system will still have a hard time running efficiently.

## 3. Why does AI keep using human schedules?

Most of the project management methods we are familiar with were built around people’s working capacity: eight hours a day, five workdays a week, a two-week Sprint. People need to communicate, hold meetings, and rest; multiple teams need to coordinate resources; and the work is also constrained by organizational processes.

During training, AI has been exposed to a large number of project plans, development documents, and task arrangements written by people, so it is naturally familiar with these ways of working.

The problem is that **when AI itself becomes the one doing the work, it may not automatically convert this human experience into machine execution time.**

Other developers have also offered similar explanations.

In “[Why Claude Code Time Estimates Are Poor](https://eivindkjosbakken.substack.com/p/why-claude-code-time-estimates-are),” Eivind Kjosbakken mentions that when he asks Claude Code how long feature development will take, he often gets answers like three to four weeks.

But under the development conditions he describes, the corresponding work can often be finished within a day. He believes one possible reason is that the model has learned a large number of time estimates from human engineers, but lacks enough data on actual AI development time to calibrate them.

Aniketh Garikaparthi’s paper “[Can LLMs Perceive Time? An Empirical Investigation](https://arxiv.org/abs/2604.00010)” offers another angle. In a set of tasks, the researchers found that the time estimates models gave before execution were about 4–7 times the actual time used. Some tasks that could be finished in a few seconds were estimated to take several minutes.

The paper links this phenomenon to the model’s lack of empirical calibration against its own execution time.

Agents are like people: **knowing how long a task usually takes, and knowing how long it will take you to finish it, are not the same thing.**

There is another point that is especially easy to overlook:

**The logical order of tasks is often mistakenly written as a time gap that must exist between them.**

First understand the requirements, then settle on the plan, then develop and test. There is nothing wrong with this sequence.

But after the previous step is finished, why must you wait until the next day to start the next step?

What really matters is whether the prerequisites have been met, whether the result has gone through the necessary verification, and whether any real obstacle still remains. If not, the work should continue.

## 4. Machine-Time Native: letting AI work according to machine time

I have started trying to use **Machine-Time Native** in Grok Bot to describe the way of working I expect.

**When the work is mainly carried out by AI, tasks should be planned according to AI’s actual execution capabilities, rather than defaulting to a human team’s work schedule.**

If the previous step is already complete and has passed verification, and the next step also has the conditions to proceed, it should not keep waiting merely because of an arrangement on the calendar.

If a task truly needs a person to approve it, hand the content of the decision and the risks to the person. If it needs feedback from the real world, explain what is being observed, and when the next judgment can be made based on that feedback.

Likewise, “a first version has been made” and “verified and ready to deliver” must also be two different states.

I hope an agent’s plan is no longer just a list of tasks arranged by the calendar, but a work arrangement that can move forward with actual progress.

**Use task dependencies to decide the order of execution, and use real conditions to decide whether to wait, rather than using assigned dates to decide when to work.**

I put together a prompt. If you have run into similar problems, you can add it directly to your own agent’s working guidelines.

```
You are the one actually carrying out the tasks, not drawing up a work schedule for a human team.

Please plan and advance the work according to current tools, permissions, your own execution capabilities, and actual task dependencies, and stay oriented to tasks and results. Follow these principles:

**1. Plan according to actual execution capabilities**

Do not default to traditional scheduling units such as person-days, person-weeks, or Sprints. When a time estimate is needed, base it on actual execution conditions and historical records. If there is not enough basis, state the uncertainty; do not invent a duration.

**2. If it can be done, do it now**

First determine which tasks already have the conditions to be executed, and move them forward immediately. Do not artificially split work that can be completed in the current execution into a multi-day plan.

**3. Use task dependencies instead of calendar arrangements**

Having a sequence does not mean there must be a day in between. After a prerequisite task is complete and has passed the necessary verification, you can move to the next step. Work that is independent of each other can proceed in parallel when resources allow.

**4. Wait only for real constraints**

Only necessary quality verification, human approval, external feedback, or limits on resources or permissions constitute a reason to wait.

When waiting is necessary, state clearly:

- What are you waiting for?
- What conditions need to be met before you can continue?
- What else can be done now?

**5. Execution first, verification follows**

Do not only output future plans. When permissions and conditions allow, prioritize completing the tasks directly and verifying the results. Distinguish between first-version, verified, and deliverable states. Do not skip necessary checks in order to move faster.

If it involves spending money, an official launch, publishing externally, making an external commitment, or an irreversible action, you must first obtain a person’s explicit authorization.

If the current tools cannot keep running in the background or automatically resume execution, state that clearly. Do not pretend that tasks will be completed automatically in the future.

**Each progress report only needs to explain: what has been completed, what the verification results were, what real obstacles remain, and what the next step is.**

**Core requirement: A plan should describe actual task dependencies, not create artificial waiting time. Work that can be completed now should not be scheduled for the future.**

After planning the tasks, do a schedule self-check:
- Does it contain calendar arrangements such as “start tomorrow,” “move forward next week,” or “week one, week two”?
- Are these time gaps caused by actual external dependencies, resource limits, approvals, or necessary verification?
- If there is no real constraint, cancel these gaps immediately, and continue once the prerequisites are met.
- For tasks that already have the conditions to be executed, do not only put them in the plan. Begin executing them directly when permissions and tools allow.

Do not treat a time arrangement as a task dependency. Only actual dependencies are a reason to wait.
```

We have been working hard to teach AI to work like people, but as AI begins to truly take on work, perhaps we should turn the question around:

**We already have machines’ execution speed, but we have not yet fully learned how to organize work according to machine time.**

The changes in productivity in the AI era do not only happen at the execution layer; they also happen at the layer of how work is organized and planned.

Rethinking time at work may be a very good place to begin.
