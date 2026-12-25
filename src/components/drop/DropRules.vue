<script setup>
defineProps({
  rules: { type: Array, default: () => [] }
})
</script>

<template>
  <section id="drop-rules" class="scroll-mt-[110px] border-t border-gray-200 bg-white">
    <div class="mx-auto max-w-[1240px] px-4 py-14 md:px-8 md:py-20">
      <div class="grid gap-10 lg:grid-cols-12">
        <div class="lg:col-span-4">
          <p class="text-[9px] font-bold uppercase tracking-[0.3em] text-gray-400 md:text-[10px]">
            RULES / 抢购规则
          </p>
          <h2 class="mt-4 text-3xl font-black tracking-tight text-gray-900 md:text-4xl">
            看清楚再抢
          </h2>
          <p class="mt-3 text-sm leading-7 text-gray-500">
            本场为限时限量活动，下单前请确认限购、发货与退款规则。
          </p>
        </div>

        <div class="lg:col-span-8">
          <details
            v-for="(rule, index) in rules"
            :key="rule.title"
            class="group border-b border-gray-200 py-5 first:border-t"
            :open="index === 0"
          >
            <summary class="flex cursor-pointer list-none items-center justify-between gap-4">
              <span class="text-sm font-bold text-gray-900">{{ rule.title }}</span>
              <span
                class="text-xl font-light leading-none text-gray-400 transition-transform duration-300 group-open:rotate-45"
                aria-hidden="true"
              >
                +
              </span>
            </summary>
            <p class="mt-3 max-w-2xl text-[13px] leading-7 text-gray-500">
              {{ rule.content }}
            </p>
          </details>
        </div>
      </div>
    </div>
  </section>
</template>
