---
layout: page
---
<script setup>
import {
  VPTeamPage,
  VPTeamPageTitle,
  VPTeamMembers,
  VPTeamPageSection
} from 'vitepress/theme'

const coreMembers = [
  {
    avatar: 'https://www.github.com/dimas-oktavian17.png',
    name: 'Dimas Oktavian',
    title: 'Founder @ Oktanetflow',
    links: [
      { icon: 'github', link: 'https://github.com/Dimas-oktavian17', label: 'GitHub' }
    ]
  }
]
</script>

<VPTeamPage>
  <VPTeamPageTitle>
    <template #title>Our Team</template>
    <template #lead>
      Oktanetflow is an independently maintained open-source knowledge base open to the public. We welcome collaborators to share documentation and grow technical literacy together.
    </template>
  </VPTeamPageTitle>

  <VPTeamPageSection>
    <template #title>Core Team</template>
    <template #lead>Founder driving the vision, architecture, and development of Oktanetflow.</template>
    <template #members>
      <VPTeamMembers :members="coreMembers" />
    </template>
  </VPTeamPageSection>
</VPTeamPage>
