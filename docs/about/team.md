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
    title: 'Pendiri @ Oktanetflow',
    links: [
      { icon: 'github', link: 'https://github.com/Dimas-oktavian17', label: 'GitHub' }
    ]
  }
]
</script>

<VPTeamPage>
  <VPTeamPageTitle>
    <template #title>Tim Kami</template>
    <template #lead>
      Oktanetflow adalah basis pengetahuan sumber terbuka (open-source) yang dikelola secara mandiri dan terbuka bagi publik. Kami mengundang Anda untuk berkolaborasi, berbagi dokumentasi, serta meningkatkan literasi teknologi bersama.
    </template>
  </VPTeamPageTitle>

  <VPTeamPageSection>
    <template #title>Tim Inti</template>
    <template #lead>Pendiri yang mendorong visi, arsitektur, dan pengembangan Oktanetflow.</template>
    <template #members>
      <VPTeamMembers :members="coreMembers" />
    </template>
  </VPTeamPageSection>
</VPTeamPage>
