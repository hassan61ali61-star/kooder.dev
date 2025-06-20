Project Context: Kooder UI Redesign (v0 Initiative)
Objective: The primary goal has been to redesign the Kooder application's frontend to precisely match the modern, minimalist aesthetic of the "v0" reference design.
Work Completed:
Complete Theming Overhaul:
We replaced the entire color palette, implementing a new dark theme with a pure black (#000000) background for the main page canvas on desktop.
All core components (buttons, inputs, borders, backgrounds) were updated to use the new color variables defined in tailwind.css.
Homepage Layout Redesign:
The initial layout with two large suggestion boxes has been completely removed.
It was replaced with a cleaner, more focused design featuring three small, pill-style suggestion buttons that directly populate the chat input.
The "Open a Repo" functionality was reintroduced as a compact, redesigned component centered neatly below the suggestion pills, preserving the feature without cluttering the UI.
Chat Input Form (Pixel-Perfect Polish):
The main TaskForm component has been meticulously styled to match the v0 reference, including precise padding, borders, and shadows.
The textarea has been configured to resize automatically, and the browser's default resize handle has been removed.
The hover/focus ring effect on the form has been removed to match the v0 behavior.
Iconography and Font Adjustments:
The icons in the chat input area have been updated and repositioned. We now have an "Enhance Prompt" icon and an "Attach File" icon, both styled to match the v0 reference, placed to the left of the send button.
The main headline ("What do you want to build?") has been updated to use the correct responsive font sizes and text-pretty for better typography.
Current Status: The application's homepage and core UI elements now closely mirror the v0 design, providing a clean, modern, and focused user experience. We are now ready for the next set of tasks or refinements.



Now I want to start with the remaing component in v0 to make my app similar to it, for this reason i'll give you the second page elements from v0 and my code to redsign it.

I want you to make the size of current app component similar to v0 but don't add a new component you will just redesgin the exist I meand if there any component in v0 don't add it but make the current similar to v0.



v0 html for second page:-
'''
<html class="dark" lang="en" style="color-scheme: dark;">
<body class="font-sans text-gray-900 antialiased __variable_ad2de5 __variable_3db593 __variable_ce7198 reduce-motion underline-links" style=""><div hidden=""></div><div class="max-h-screen-patched min-h-screen-patched bg-background sm:bg-muted flex w-full flex-col overflow-auto" vaul-drawer-wrapper="" style="transform-origin: center top; transition-property: transform, border-radius; transition-duration: 0.5s; transition-timing-function: cubic-bezier(0.32, 0.72, 0, 1);"><!--$--><!--/$--><div role="region" aria-label="Notifications (F8)" tabindex="-1" style="pointer-events:none"><ol tabindex="-1" class="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col lg:max-w-[420px]"></ol></div><section aria-label="Notifications alt+T" tabindex="-1" aria-live="polite" aria-relevant="additions text" aria-atomic="false"></section><!--$--><!--/$--><div class="flex min-h-0 flex-1"><!--$--><aside></aside><div class="fixed inset-0 hidden sm:block z-30" data-hit-area="true" style="width: 8px; height: 38px; top: 0px;"></div><div class="fixed inset-0 hidden sm:block z-30" data-hit-area="true" style="width: 24px; top: 36px; bottom: 40dvh;"></div><div style="padding:44px 0 16px 0;z-index:50;width:0;transition-property:width, padding;transition-duration:0ms;transition-timing-function:cubic-bezier(0.31, 0.1, 0.08, 0.96);transition-delay:0ms;will-change:width, padding" class="sticky top-0 hidden origin-left sm:block sidebar peer" data-fixed-sidebar="true" inert=""><aside data-state="collapsed" class="z-20 flex h-full flex-col rounded-lg rounded-l-none border border-l-0 bg-none material-large bg-muted border-alpha-200 overflow-visible" style="width: 240px; transform: scale(0.99) translateX(-240px); transition-property: opacity, transform, border-color, background, box-shadow; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.31, 0.1, 0.08, 0.96); transition-delay: 0ms; will-change: border-color, background;"><div class="flex flex-col items-stretch p-2 gap-3"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-4 text-sm has-[&gt;kbd]:gap-3 has-[&gt;svg]:px-3 has-[&gt;kbd]:pr-[6px] hover:bg-gray-150 focus-visible:bg-gray-150 data-[state=open]:bg-gray-150 active:bg-gray-150 relative h-8 min-h-8 gap-0 rounded-md !pl-1.5 !pr-0 w-fit min-w-32 max-w-[calc(100%-36px)] sm:hidden" aria-label="Scope Switcher" type="button" id="radix-«rc»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><span class="bg-alpha-400 relative shrink-0 select-none items-center justify-center overflow-hidden after:absolute after:inset-0 after:border after:mix-blend-darken dark:after:mix-blend-lighten text-[0.5rem] [&amp;_svg]:size-3 rounded-full after:rounded-full mr-1.5 block size-5"><img class="h-full w-full object-cover aspect-auto" alt="Avatar" title="" src="https://vercel.com/api/www/avatar/7lt6TSnsYCnA8lbHqzNbss3u" style="background-image: url(&quot;https://vercel.com/api/www/avatar/7lt6TSnsYCnA8lbHqzNbss3u&quot;); background-size: cover;"></span><div class="flex min-w-0 flex-1 items-center truncate text-start text-sm font-medium leading-[20px] text-gray-900"><div class="max-w-64 truncate">Personal</div><div class="disabled:border-alpha-300 focus-visible:ring-offset-background pointer-events-none inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border font-medium outline-none ring-blue-600 transition-all focus-visible:ring-2 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 [&amp;&gt;svg]:pointer-events-none border-gray-200 text-gray-900 hover:border-gray-100 hover:bg-gray-100 focus:border-gray-100 focus:bg-gray-100 focus-visible:border-gray-100 focus-visible:bg-gray-100 gap-1 text-[0.69rem] has-[&gt;svg]:pl-1 [&amp;&gt;svg]:size-3 bg-alpha-400 ml-1.5 h-[18px] rounded-full border-none px-1.5">Free </div></div><svg class="mx-1 !text-gray-500" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.7071 2.39644C8.31658 2.00592 7.68341 2.00592 7.29289 2.39644L4.46966 5.21966L3.93933 5.74999L4.99999 6.81065L5.53032 6.28032L7.99999 3.81065L10.4697 6.28032L11 6.81065L12.0607 5.74999L11.5303 5.21966L8.7071 2.39644ZM5.53032 9.71966L4.99999 9.18933L3.93933 10.25L4.46966 10.7803L7.29289 13.6035C7.68341 13.9941 8.31658 13.9941 8.7071 13.6035L11.5303 10.7803L12.0607 10.25L11 9.18933L10.4697 9.71966L7.99999 12.1893L5.53032 9.71966Z" fill="currentColor"></path></svg></button><div class="flex w-full min-w-0 flex-col items-stretch gap-0.5"><ul class="flex w-full min-w-0 flex-col gap-0.5"><a class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 border-alpha-400 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 bg-background-subtle text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus-visible:bg-gray-100 h-8 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] rounded-lg border-none shadow-sm mb-2 flex flex-row items-center gap-2.5" href="/chat"><span>New Chat</span></a><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><button class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 group"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 6.5C1.5 3.73858 3.73858 1.5 6.5 1.5C9.26142 1.5 11.5 3.73858 11.5 6.5C11.5 9.26142 9.26142 11.5 6.5 11.5C3.73858 11.5 1.5 9.26142 1.5 6.5ZM6.5 0C2.91015 0 0 2.91015 0 6.5C0 10.0899 2.91015 13 6.5 13C8.02469 13 9.42677 12.475 10.5353 11.596L13.9697 15.0303L14.5 15.5607L15.5607 14.5L15.0303 13.9697L11.596 10.5353C12.475 9.42677 13 8.02469 13 6.5C13 2.91015 10.0899 0 6.5 0Z" fill="currentColor"></path></svg><span>Search</span><kbd class="items-center gap-1 ml-auto hidden opacity-0 transition-opacity group-hover:opacity-100 sm:flex"><kbd class="pointer-events-none flex select-none items-center justify-center rounded-sm text-xs font-normal tabular-nums tracking-tight h-4 px-1 bg-alpha-200 text-gray-600">Ctrl</kbd><kbd class="pointer-events-none flex select-none items-center justify-center rounded-sm text-xs font-normal tabular-nums tracking-tight h-4 bg-alpha-200 text-gray-600 w-4 px-0">K</kbd></kbd></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/projects"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M2.5 5.5V2.5H5.5V5.5H2.5ZM1 2C1 1.44772 1.44772 1 2 1H6C6.55228 1 7 1.44772 7 2V6C7 6.55228 6.55228 7 6 7H2C1.44772 7 1 6.55228 1 6V2ZM2.5 13.5V10.5H5.5V13.5H2.5ZM1 10C1 9.44772 1.44772 9 2 9H6C6.55228 9 7 9.44772 7 10V14C7 14.5523 6.55228 15 6 15H2C1.44772 15 1 14.5523 1 14V10ZM10.5 2.5V5.5H13.5V2.5H10.5ZM10 1C9.44772 1 9 1.44772 9 2V6C9 6.55228 9.44772 7 10 7H14C14.5523 7 15 6.55228 15 6V2C15 1.44772 14.5523 1 14 1H10ZM10.5 13.5V10.5H13.5V13.5H10.5ZM9 10C9 9.44772 9.44772 9 10 9H14C14.5523 9 15 9.44772 15 10V14C15 14.5523 14.5523 15 14 15H10C9.44772 15 9 14.5523 9 14V10Z" fill="currentColor"></path></svg><span>Projects</span></a></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" altmatches="/chat/blocks" href="/chat/history"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M14.5 8C14.5 11.5899 11.5899 14.5 8 14.5C4.41015 14.5 1.5 11.5899 1.5 8C1.5 4.41015 4.41015 1.5 8 1.5C11.5899 1.5 14.5 4.41015 14.5 8ZM16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8C0 3.58172 3.58172 0 8 0C12.4183 0 16 3.58172 16 8ZM8.75 4.75V4H7.25V4.75V7.875C7.25 8.18976 7.39819 8.48615 7.65 8.675L9.55 10.1L10.15 10.55L11.05 9.35L10.45 8.9L8.75 7.625V4.75Z" fill="currentColor"></path></svg><span>Recents</span></a></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" tooltip="Community" href="/community"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M10.6789 2.05378L9.81677 5.56255L13.3254 6.4247L14.1876 2.91593L10.6789 2.05378ZM10.3829 0.436426C9.93957 0.327486 9.49186 0.59858 9.38292 1.04193L8.19943 5.85853C8.09049 6.30188 8.36159 6.7496 8.80494 6.85854L13.6214 8.04205C14.0648 8.15099 14.5125 7.8799 14.6214 7.43654L15.8049 2.61994C15.9139 2.17659 15.6428 1.72887 15.1994 1.61993L10.3829 0.436426ZM9.50003 14.5C10.6046 14.5 11.5 13.6046 11.5 12.5C11.5 11.3955 10.6046 10.5 9.50003 10.5C8.39546 10.5 7.50003 11.3955 7.50003 12.5C7.50003 13.6046 8.39546 14.5 9.50003 14.5ZM9.50003 16C11.433 16 13 14.433 13 12.5C13 10.567 11.433 9.00004 9.50003 9.00004C7.56703 9.00004 6.00003 10.567 6.00003 12.5C6.00003 14.433 7.56703 16 9.50003 16ZM2.93145 5.14833L5.61583 7.51283L2.2572 8.66149L2.93145 5.14833ZM0.467708 10.0272C0.3916 10.4238 0.772291 10.7546 1.15436 10.624L7.68945 8.38894C8.07152 8.25827 8.16989 7.7636 7.86688 7.4967L2.64371 2.89595C2.33836 2.62699 1.85633 2.79184 1.77963 3.19147L0.467708 10.0272Z" fill="currentColor"></path></svg><span>Community</span></a></li></ul></div></div><div class="flex flex-col items-stretch p-2 flex-1 overflow-y-auto border-y border-transparent transition-[border-color] has-[.recents-skeleton]:border-b-gray-200"><div class="relative flex h-fit w-full flex-col gap-4"><div class="absolute inset-x-0 top-0 h-px w-full"></div><!--$--><div class="flex w-full min-w-0 flex-col items-stretch gap-0.5"><div data-state="closed" class="flex flex-col gap-0"><h2 class="flex h-[1.875rem] content-center gap-1 px-2 text-[0.8125rem] font-medium text-gray-500 w-full cursor-pointer select-none justify-between transition-colors hover:text-gray-900" type="button" aria-controls="radix-«Rmct7lbt4lfffb»" aria-expanded="false" data-state="closed">Favorite Projects<svg class="h-4 w-4 translate-y-px" data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.74999 3.93933L7.28032 4.46966L10.1035 7.29288C10.4941 7.68341 10.4941 8.31657 10.1035 8.7071L7.28032 11.5303L6.74999 12.0607L5.68933 11L6.21966 10.4697L8.68933 7.99999L6.21966 5.53032L5.68933 4.99999L6.74999 3.93933Z" fill="currentColor"></path></svg></h2><div data-state="closed" id="radix-«Rmct7lbt4lfffb»" hidden="" style=""></div></div></div><!--/$--><!--$--><div class="flex w-full min-w-0 flex-col items-stretch gap-0.5"><div data-state="closed" class="flex flex-col gap-0"><h2 class="flex h-[1.875rem] content-center gap-1 px-2 text-[0.8125rem] font-medium text-gray-500 w-full cursor-pointer select-none justify-between transition-colors hover:text-gray-900" type="button" aria-controls="radix-«Rqct7lbt4lfffb»" aria-expanded="false" data-state="closed">Favorite Chats<svg class="h-4 w-4 translate-y-px" data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.74999 3.93933L7.28032 4.46966L10.1035 7.29288C10.4941 7.68341 10.4941 8.31657 10.1035 8.7071L7.28032 11.5303L6.74999 12.0607L5.68933 11L6.21966 10.4697L8.68933 7.99999L6.21966 5.53032L5.68933 4.99999L6.74999 3.93933Z" fill="currentColor"></path></svg></h2><div data-state="closed" id="radix-«Rqct7lbt4lfffb»" hidden="" style=""></div></div></div><!--/$--><!--$--><div class="flex w-full min-w-0 flex-col items-stretch gap-0.5"><div data-state="open" class="flex flex-col gap-0"><h2 class="flex h-[1.875rem] content-center gap-1 px-2 text-[0.8125rem] font-medium text-gray-500 w-full cursor-pointer select-none justify-between transition-colors hover:text-gray-900" type="button" aria-controls="radix-«Ruct7lbt4lfffb»" aria-expanded="true" data-state="open">Recents<svg class="h-4 w-4 translate-y-px rotate-90 transition-transform" data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.74999 3.93933L7.28032 4.46966L10.1035 7.29288C10.4941 7.68341 10.4941 8.31657 10.1035 8.7071L7.28032 11.5303L6.74999 12.0607L5.68933 11L6.21966 10.4697L8.68933 7.99999L6.21966 5.53032L5.68933 4.99999L6.74999 3.93933Z" fill="currentColor"></path></svg></h2><div data-state="open" id="radix-«Ruct7lbt4lfffb»" style="transition-duration: 0s; animation-name: none; --radix-collapsible-content-height: 1681.0201416015625px; --radix-collapsible-content-width: 210.87001037597656px;"><ul class="flex w-full min-w-0 flex-col gap-0.5"><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="true" href="/chat/print-atef-app-LfXJRiEhDTt"><span title="Print atef app">Print atef app</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«r14j»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/full-stack-crm-tool-Wuh22Lhf4ze"><span title="Full stack crm tool">Full stack crm tool</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R10luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/hi-back-24KN0vC3xug"><span title="Hi back">Hi back</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«rcp»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/modern-landing-page-design-DvDyViLeGTN"><span title="Modern landing page design">Modern landing page design</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R10duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/nextjs-dashboard-UN7XwV5xtyh"><span title="Nextjs Dashboard">Nextjs Dashboard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R10tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/financial-dashboard-functional-K1stMZNEfsW"><span title="Financial Dashboard - Functional">Financial Dashboard - Functional</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R115uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/dashboard-Gd6IDFeiIBo"><span title="Dashboard">Dashboard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R11duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/futuristic-dashboard-8cerSWmb6MO"><span title="Futuristic Dashboard">Futuristic Dashboard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R11luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/futuristic-dashboard-18daXm7j1n5"><span title="Futuristic Dashboard">Futuristic Dashboard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R11tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/hotel-dashboard-UFoXH3fvarP"><span title="Hotel Dashboard">Hotel Dashboard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R125uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/fitness-app-NAjtdq6PKos"><span title="Fitness App">Fitness App</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R12duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/financial-dashboard-FmIV8mQe9Cy"><span title="Financial Dashboard">Financial Dashboard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R12luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/two-column-login-Q6AtO5MyRNc"><span title="Two-column Login">Two-column Login</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R12tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/signup-page-dark-modern-2WZ3MoqPxIw"><span title="Signup page - Dark Modern">Signup page - Dark Modern</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R135uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/aakash4-dev-s-portfolio-website-BrIcD4mHffs"><span title="Aakash4Dev's Portfolio Website">Aakash4Dev's Portfolio Website</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R13duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/portfolio-ZXZRlO52fcF"><span title="portfolio">portfolio</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R13luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/modern-portfolio-1CKfoOzNYcS"><span title="Modern Portfolio">Modern Portfolio</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R13tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/lukmansk-s-next-js-landing-page-yr2mWTEkmeo"><span title="lukmansk's Next.js landing page">lukmansk's Next.js landing page</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R145uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/react-ui-builder-LDkZJrEWcph"><span title="React ui builder">React ui builder</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R14duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/portfolio-design-7jU6V9P6MK2"><span title="Portfolio Design">Portfolio Design</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R14luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/modern-crm-tool-4EHAYYWNWS8"><span title="Modern CRM tool">Modern CRM tool</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R14tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/futuristic-dashboard-gXnjGGTp0PZ"><span title="Futuristic Dashboard">Futuristic Dashboard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R155uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/nextjs-dashboard-hXvNW9q5DsF"><span title="Nextjs Dashboard">Nextjs Dashboard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R15duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/two-column-login-card-Ser1ULwrbpT"><span title="Two-column Login Card">Two-column Login Card</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R15luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/crop-studio-landing-3ffhjhexSRK"><span title="Crop Studio Landing">Crop Studio Landing</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R15tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/pyment-modal-build-vuza5eagweR"><span title="Pyment modal build">Pyment modal build</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R165uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/build-pyment-modal-4YpGUTShysJ"><span title="Build pyment Modal.">Build pyment Modal.</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R16duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/creative-agency-portfolio-SzkZwEXjnJ0"><span title="Creative Agency Portfolio">Creative Agency Portfolio</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R16luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/next-js-ai-application-1cWscai5c3O"><span title="Next.js AI Application">Next.js AI Application</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R16tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/two-column-login-card-grrzrwp9iCR"><span title="Two-column Login Card">Two-column Login Card</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R175uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/payment-modal-ug4MKXICOfI"><span title="Payment Modal">Payment Modal</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R17duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/next-js-shadcn-ui-YbiPGUgYHZ1"><span title="Next.js + shadcn/ui">Next.js + shadcn/ui</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R17luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/custom-crm-system-uPsDK7DPeYb"><span title="Custom CRM system">Custom CRM system</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R17tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/custom-crm-build-2ieGXaWLhkP"><span title="Custom CRM Build">Custom CRM Build</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R185uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/next-js-todo-list-app-UWWhveHsVZK"><span title="Next.js Todo List App">Next.js Todo List App</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R18duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/forcing-structured-output-iP8t9EiLt0o"><span title="Forcing structured output">Forcing structured output</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R18luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/custom-crm-solution-kNDLlNBIWEO"><span title="Custom CRM Solution">Custom CRM Solution</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R18tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/modern-library-website-yVogCfr7Aqh"><span title="Modern library website">Modern library website</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R195uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/saa-s-onboarding-wizard-icPOupPs1R7"><span title="SaaS onboarding wizard">SaaS onboarding wizard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R19duct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/sticky-header-example-ZsmgJTZpiZl"><span title="Sticky header example">Sticky header example</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R19luct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/excessive-string-concatenation-tHqS9JiUev9"><span title="Excessive string concatenation">Excessive string concatenation</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R19tuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/saa-s-pricing-calculator-1NBCsCLojwj"><span title="SaaS Pricing Calculator">SaaS Pricing Calculator</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R1a5uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/sticky-header-effect-xTJ0qHDUrgz"><span title="Sticky Header Effect">Sticky Header Effect</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R1aduct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/saa-s-pricing-calculator-qtCR1bUb6sy"><span title="SaaS pricing calculator">SaaS pricing calculator</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R1aluct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/onboarding-wizard-sYyaJ6gi19B"><span title="Onboarding Wizard">Onboarding Wizard</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R1atuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/sticky-header-effect-8n8dJ5FtlGr"><span title="Sticky Header Effect">Sticky Header Effect</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R1b5uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/sticky-header-design-YAxn5ovoXRB"><span title="Sticky Header Design">Sticky Header Design</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R1bduct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/next-js-text-display-0rYy8kYfQrA"><span title="Next.js Text Display">Next.js Text Display</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R1bluct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/cron-job-scheduler-79ijlaF6s2E"><span title="CRON Job Scheduler">CRON Job Scheduler</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R1btuct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li><li class="hover:bg-alpha-200 has-[[data-current=true]]:bg-alpha-200 has-[[data-state=open]]:bg-alpha-200 focus-within:bg-alpha-200 active:bg-alpha-200 group relative flex h-8 list-none items-center rounded-md text-gray-600 has-[button:disabled]:pointer-events-none has-[button:disabled]:opacity-50"><a class="focus-visible:ring-offset-background rounded-md group-has-[.item-action]:pr-8 [&amp;_svg]:shrink-0 [&amp;_div]:truncate [&amp;_span]:truncate whitespace-nowrap flex size-full min-w-0 items-center justify-start gap-2 px-2 text-sm font-normal outline-none text-gray-600 focus-within:text-gray-900 hover:text-gray-900 focus:text-gray-900 group-hover:text-gray-900 data-[current=true]:text-gray-900 ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1" data-current="false" href="/chat/hello-49y0cNEE9SE"><span title="Hello">Hello</span></a><button class="focus-visible:ring-offset-background inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] z-10 shrink-0 p-0 has-[&gt;svg]:p-0 touch:opacity-100 item-action hover:bg-alpha-200 data-[state=open]:bg-alpha-200 focus-visible:bg-alpha-200 active:bg-alpha-200 absolute right-2 size-5 rounded-sm bg-transparent text-gray-600 opacity-0 transition-all hover:text-gray-900 focus:text-gray-900 focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 group-has-[[data-current=true]]:opacity-100 data-[state=open]:opacity-100" cmdk-item-actions="" type="button" id="radix-«R1c5uct7lbt4lfffb»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" style="color:currentColor" viewBox="0 0 16 16" width="16"><path fill-rule="evenodd" clip-rule="evenodd" d="M4 8C4 8.82843 3.32843 9.5 2.5 9.5C1.67157 9.5 1 8.82843 1 8C1 7.17157 1.67157 6.5 2.5 6.5C3.32843 6.5 4 7.17157 4 8ZM9.5 8C9.5 8.82843 8.82843 9.5 8 9.5C7.17157 9.5 6.5 8.82843 6.5 8C6.5 7.17157 7.17157 6.5 8 6.5C8.82843 6.5 9.5 7.17157 9.5 8ZM13.5 9.5C14.3284 9.5 15 8.82843 15 8C15 7.17157 14.3284 6.5 13.5 6.5C12.6716 6.5 12 7.17157 12 8C12 8.82843 12.6716 9.5 13.5 9.5Z" fill="currentColor"></path></svg><span class="sr-only">Open chat actions</span></button></li></ul></div></div></div><!--/$--><div class="absolute inset-x-0 bottom-0 h-px w-full"></div></div><div class="from-muted via-muted/75 pointer-events-none absolute bottom-0 left-0 right-2 z-10 h-16 bg-gradient-to-t transition-opacity opacity-100"></div></div><!--$--><!--/$--></aside></div><!--/$--><!--$--><!--/$--><!--$--><!--$--><!--$--><!--/$--><div class="relative flex min-w-0 flex-1 flex-col min-h-screen-patched"><header class="@container/chat-header relative z-20 flex h-14 w-full shrink-0 items-center justify-between gap-4 px-3 sm:h-11 sm:px-2"><nav class="flex w-full min-w-0 flex-1 items-center"><div class="hidden sm:mr-1 sm:flex"><a data-testid="header-logo" class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] size-8 w-auto rounded-md py-1.5 has-[&gt;svg]:px-1 [&amp;&gt;svg]:size-7 border-0" href="/"><svg fill="currentColor" viewBox="0 0 40 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="size-10 translate-x-[-0.5px]"><path d="M23.3919 0H32.9188C36.7819 0 39.9136 3.13165 39.9136 6.99475V16.0805H36.0006V6.99475C36.0006 6.90167 35.9969 6.80925 35.9898 6.71766L26.4628 16.079C26.4949 16.08 26.5272 16.0805 26.5595 16.0805H36.0006V19.7762H26.5595C22.6964 19.7762 19.4788 16.6139 19.4788 12.7508V3.68923H23.3919V12.7508C23.3919 12.9253 23.4054 13.0977 23.4316 13.2668L33.1682 3.6995C33.0861 3.6927 33.003 3.68923 32.9188 3.68923H23.3919V0Z"></path><path d="M13.7688 19.0956L0 3.68759H5.53933L13.6231 12.7337V3.68759H17.7535V17.5746C17.7535 19.6705 15.1654 20.6584 13.7688 19.0956Z"></path></svg><span class="sr-only">New Chat</span></a></div><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] size-7 rounded-md sm:hidden sm:mr-1" id="sidebar-trigger"><svg class="size-4 shrink-0" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.75 2H1V3.5H1.75H14.25H15V2H14.25H1.75ZM1 7H1.75H9.25H10V8.5H9.25H1.75H1V7ZM1 12H1.75H11.25H12V13.5H11.25H1.75H1V12Z" fill="currentColor"></path></svg><span class="sr-only">Show Menu</span></button><span aria-hidden="true" class="text-alpha-400 w-4 min-w-4 select-none text-center text-lg">/</span><button class="focus-visible:ring-offset-background cursor-pointer select-none items-center justify-center whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-4 text-sm has-[&gt;kbd]:gap-3 has-[&gt;svg]:px-3 has-[&gt;kbd]:pr-[6px] hover:bg-gray-150 focus-visible:bg-gray-150 data-[state=open]:bg-gray-150 active:bg-gray-150 relative h-8 min-h-8 gap-0 rounded-md !pl-1.5 !pr-0 max-w-fit shrink grow basis-32 min-w-32 hidden sm:flex" aria-label="Scope Switcher" type="button" id="radix-«rut»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><span class="bg-alpha-400 relative shrink-0 select-none items-center justify-center overflow-hidden after:absolute after:inset-0 after:border after:mix-blend-darken dark:after:mix-blend-lighten text-[0.5rem] [&amp;_svg]:size-3 rounded-full after:rounded-full mr-1.5 block size-5"><img class="h-full w-full object-cover aspect-auto" alt="Avatar" title="" src="https://vercel.com/api/www/avatar/7lt6TSnsYCnA8lbHqzNbss3u" style="background-image: url(&quot;https://vercel.com/api/www/avatar/7lt6TSnsYCnA8lbHqzNbss3u&quot;); background-size: cover;"></span><div class="flex min-w-0 flex-1 items-center truncate text-start text-sm font-medium leading-[20px] text-gray-900"><div class="max-w-64 truncate">Personal</div><div class="disabled:border-alpha-300 focus-visible:ring-offset-background pointer-events-none inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border font-medium outline-none ring-blue-600 transition-all focus-visible:ring-2 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 [&amp;&gt;svg]:pointer-events-none border-gray-200 text-gray-900 hover:border-gray-100 hover:bg-gray-100 focus:border-gray-100 focus:bg-gray-100 focus-visible:border-gray-100 focus-visible:bg-gray-100 gap-1 text-[0.69rem] has-[&gt;svg]:pl-1 [&amp;&gt;svg]:size-3 bg-alpha-400 ml-1.5 h-[18px] rounded-full border-none px-1.5">Free </div></div><svg class="mx-1 !text-gray-500" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.7071 2.39644C8.31658 2.00592 7.68341 2.00592 7.29289 2.39644L4.46966 5.21966L3.93933 5.74999L4.99999 6.81065L5.53032 6.28032L7.99999 3.81065L10.4697 6.28032L11 6.81065L12.0607 5.74999L11.5303 5.21966L8.7071 2.39644ZM5.53032 9.71966L4.99999 9.18933L3.93933 10.25L4.46966 10.7803L7.29289 13.6035C7.68341 13.9941 8.31658 13.9941 8.7071 13.6035L11.5303 10.7803L12.0607 10.25L11 9.18933L10.4697 9.71966L7.99999 12.1893L5.53032 9.71966Z" fill="currentColor"></path></svg></button><span aria-hidden="true" class="text-alpha-400 w-4 min-w-4 select-none text-center text-lg hidden sm:block">/</span><div aria-label="Breadcrumb" class="@[30rem]/chat-header:flex hidden min-w-0 items-center text-gray-500"><div class="flex w-full min-w-0 items-center gap-1 md:hidden mx-1 max-w-[140px]"><a class="flex min-w-0 items-center justify-start gap-1 text-sm font-medium text-gray-500 underline-offset-2 transition-all hover:text-gray-900 hover:underline" href="/chat/projects/bnNrZE6ZZYX"><button class="flex min-w-0 items-center justify-start gap-1 text-sm font-medium text-gray-500 underline-offset-2 transition-all hover:text-gray-900 hover:underline"><div class="truncate">Print atef app</div></button></a><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] relative h-7 w-4 rounded-md text-gray-500" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="radix-«r105»" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.7071 2.39644C8.31658 2.00592 7.68341 2.00592 7.29289 2.39644L4.46966 5.21966L3.93933 5.74999L4.99999 6.81065L5.53032 6.28032L7.99999 3.81065L10.4697 6.28032L11 6.81065L12.0607 5.74999L11.5303 5.21966L8.7071 2.39644ZM5.53032 9.71966L4.99999 9.18933L3.93933 10.25L4.46966 10.7803L7.29289 13.6035C7.68341 13.9941 8.31658 13.9941 8.7071 13.6035L11.5303 10.7803L12.0607 10.25L11 9.18933L10.4697 9.71966L7.99999 12.1893L5.53032 9.71966Z" fill="currentColor"></path></svg><div class="absolute -inset-x-2 inset-y-0"></div></button></div><div class="hidden w-full min-w-0 md:block mx-1 max-w-[140px]"><div class="flex items-center gap-1"><a class="flex min-w-0 items-center justify-start gap-1 text-sm font-medium text-gray-500 underline-offset-2 transition-all hover:text-gray-900 hover:underline" href="/chat/projects/bnNrZE6ZZYX"><button class="flex min-w-0 items-center justify-start gap-1 text-sm font-medium text-gray-500 underline-offset-2 transition-all hover:text-gray-900 hover:underline"><div class="truncate">Print atef app</div></button></a><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] relative h-7 w-4 rounded-md text-gray-500" type="button" id="radix-«r108»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.7071 2.39644C8.31658 2.00592 7.68341 2.00592 7.29289 2.39644L4.46966 5.21966L3.93933 5.74999L4.99999 6.81065L5.53032 6.28032L7.99999 3.81065L10.4697 6.28032L11 6.81065L12.0607 5.74999L11.5303 5.21966L8.7071 2.39644ZM5.53032 9.71966L4.99999 9.18933L3.93933 10.25L4.46966 10.7803L7.29289 13.6035C7.68341 13.9941 8.31658 13.9941 8.7071 13.6035L11.5303 10.7803L12.0607 10.25L11 9.18933L10.4697 9.71966L7.99999 12.1893L5.53032 9.71966Z" fill="currentColor"></path></svg><div class="absolute -inset-x-2 inset-y-0"></div></button></div></div><span aria-hidden="true" class="text-alpha-400 w-4 min-w-4 select-none text-center text-lg">/</span></div><h1 class="flex min-w-0 items-center gap-1.5 text-sm text-gray-900 ml-1"><button class="disabled:border-alpha-300 border-alpha-400 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 select-text border-none bg-transparent !p-0 underline-offset-2 hover:border-none hover:bg-transparent hover:underline focus:border-gray-100 focus:bg-transparent focus-visible:border-gray-100 focus-visible:bg-transparent h-10 has-[&gt;kbd]:gap-3 has-[&gt;svg]:px-3 has-[&gt;kbd]:pr-[6px] !h-auto flex-1 truncate rounded-sm p-0 text-sm font-medium text-gray-900" name="Rename Chat" data-state="closed"><div aria-label="Print atef app" class="truncate" data-testid="chat-title"><div class="truncate"><span aria-hidden="true">P</span><span aria-hidden="true">r</span><span aria-hidden="true">i</span><span aria-hidden="true">n</span><span aria-hidden="true">t</span><span aria-hidden="true"> </span><span aria-hidden="true">a</span><span aria-hidden="true">t</span><span aria-hidden="true">e</span><span aria-hidden="true">f</span><span aria-hidden="true"> </span><span aria-hidden="true">a</span><span aria-hidden="true">p</span><span aria-hidden="true">p</span></div></div></button><div class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 border-alpha-400 hover:border-alpha-600 focus-visible:ring-offset-background shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border font-medium outline-none ring-blue-600 transition-all focus-visible:ring-2 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 [&amp;&gt;svg]:pointer-events-none h-5 px-[6px] has-[&gt;svg]:pl-1 [&amp;&gt;svg]:size-3 sm:@[21rem]/chat-header:flex pointer-events-auto hidden gap-0 text-[11px]"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="width: 14px; height: 14px; color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.5 6V7H6.5V6C6.5 5.17157 7.17157 4.5 8 4.5C8.82843 4.5 9.5 5.17157 9.5 6ZM5 7V6C5 4.34315 6.34315 3 8 3C9.65685 3 11 4.34315 11 6V7H12V11.5C12 12.3284 11.3284 13 10.5 13H5.5C4.67157 13 4 12.3284 4 11.5V7H5Z" fill="currentColor"></path></svg><p>Private</p></div></h1></nav><div class="flex items-center gap-1.5"><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 border-alpha-400 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 bg-background-subtle text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus-visible:bg-gray-100 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] h-7 min-w-7 overflow-hidden rounded-[6px] px-0" type="button" id="radix-«ruv»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><div class="relative grid overflow-visible" style="transition-property: width, height; transition-duration: 0s; transition-timing-function: cubic-bezier(0.3, 0.1, 0.1, 0.95); transition-delay: 0ms; will-change: width, height; place-items: center; place-content: center; width: auto; height: auto;"><div class="grid-stack" style="will-change: opacity; opacity: 1;"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M7.70059 1.73618L7.74488 1.5H8.2551L8.29938 1.73618C8.4406 2.48936 8.98357 3.04807 9.63284 3.27226C9.82296 3.33791 10.008 3.41476 10.1871 3.50207C10.805 3.80328 11.5845 3.7922 12.2172 3.35933L12.4158 3.22342L12.7766 3.5842L12.6407 3.78284C12.2078 4.41549 12.1967 5.19496 12.4979 5.81292C12.5852 5.99203 12.6621 6.17703 12.7277 6.36714C12.9519 7.01642 13.5106 7.55938 14.2638 7.7006L14.5 7.74489V8.25511L14.2638 8.2994C13.5106 8.44062 12.9519 8.98359 12.7277 9.63286C12.6621 9.82298 12.5852 10.008 12.4979 10.1871C12.1967 10.805 12.2078 11.5845 12.6407 12.2172L12.7766 12.4158L12.4158 12.7766L12.2172 12.6407C11.5845 12.2078 10.805 12.1967 10.1871 12.4979C10.008 12.5852 9.82296 12.6621 9.63284 12.7277C8.98357 12.9519 8.4406 13.5106 8.29938 14.2638L8.2551 14.5H7.74488L7.70059 14.2638C7.55937 13.5106 7.0164 12.9519 6.36713 12.7277C6.17702 12.6621 5.99202 12.5852 5.8129 12.4979C5.19495 12.1967 4.41548 12.2078 3.78283 12.6407L3.5842 12.7766L3.22342 12.4158L3.35932 12.2172C3.79219 11.5845 3.80326 10.8051 3.50206 10.1871C3.41475 10.008 3.3379 9.82298 3.27225 9.63285C3.04806 8.98358 2.48935 8.44061 1.73616 8.29939L1.5 8.25511V7.74489L1.73616 7.70061C2.48935 7.55939 3.04806 7.01642 3.27225 6.36715C3.3379 6.17703 3.41475 5.99203 3.50205 5.81291C3.80326 5.19496 3.79218 4.41549 3.35931 3.78283L3.2234 3.5842L3.58418 3.22342L3.78282 3.35932C4.41547 3.79219 5.19494 3.80327 5.8129 3.50207C5.99201 3.41476 6.17701 3.33791 6.36713 3.27226C7.0164 3.04807 7.55937 2.48936 7.70059 1.73618ZM6.49999 0H9.49999L9.77369 1.45974C9.80837 1.64472 9.94454 1.79299 10.1224 1.85441C10.3702 1.93996 10.6111 2.04007 10.8443 2.15371C11.0135 2.2362 11.2148 2.22768 11.3701 2.12137L12.5962 1.28249L14.7175 3.40381L13.8786 4.62987C13.7723 4.78525 13.7638 4.98647 13.8463 5.1557C13.9599 5.38885 14.06 5.62981 14.1456 5.87756C14.207 6.05545 14.3553 6.19161 14.5402 6.2263L16 6.5V9.5L14.5402 9.7737C14.3553 9.80839 14.207 9.94455 14.1456 10.1224C14.06 10.3702 13.9599 10.6112 13.8463 10.8443C13.7638 11.0135 13.7723 11.2148 13.8786 11.3701L14.7175 12.5962L12.5962 14.7175L11.3701 13.8786C11.2147 13.7723 11.0135 13.7638 10.8443 13.8463C10.6111 13.9599 10.3702 14.06 10.1224 14.1456C9.94454 14.207 9.80837 14.3553 9.77369 14.5403L9.49999 16H6.49999L6.22628 14.5403C6.1916 14.3553 6.05544 14.207 5.87755 14.1456C5.6298 14.06 5.38884 13.9599 5.15569 13.8463C4.98645 13.7638 4.78523 13.7723 4.62985 13.8786L3.40381 14.7175L1.28249 12.5962L2.12136 11.3702C2.22767 11.2148 2.23619 11.0136 2.1537 10.8443C2.04006 10.6112 1.93995 10.3702 1.8544 10.1224C1.79297 9.94455 1.6447 9.80838 1.45973 9.7737L0 9.5V6.5L1.45973 6.2263C1.6447 6.19162 1.79297 6.05545 1.8544 5.87756C1.93995 5.62981 2.04005 5.38885 2.1537 5.15569C2.23619 4.98646 2.22766 4.78524 2.12135 4.62986L1.28247 3.40381L3.40379 1.28249L4.62984 2.12136C4.78522 2.22767 4.98644 2.2362 5.15568 2.15371C5.38883 2.04007 5.6298 1.93996 5.87755 1.85441C6.05544 1.79299 6.1916 1.64472 6.22628 1.45975L6.49999 0ZM9.49998 8C9.49998 8.82843 8.82841 9.5 7.99998 9.5C7.17156 9.5 6.49998 8.82843 6.49998 8C6.49998 7.17157 7.17156 6.5 7.99998 6.5C8.82841 6.5 9.49998 7.17157 9.49998 8ZM11 8C11 9.65685 9.65684 11 7.99998 11C6.34313 11 4.99998 9.65685 4.99998 8C4.99998 6.34315 6.34313 5 7.99998 5C9.65684 5 11 6.34315 11 8Z" fill="currentColor"></path></svg></div></div><span class="sr-only">Settings</span></button><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 border-alpha-400 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 bg-background-subtle text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus-visible:bg-gray-100 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] group rounded-md px-2 has-[&gt;svg]:px-2 size-7" data-state="closed"><svg class="!size-3.5 md:!size-4" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" aria-hidden="true" style="color: currentcolor;">
  <path d="M12.5 0C13.8807 0 15 1.11929 15 2.5C15 3.61933 14.2642 4.56613 13.25 4.88477V6C13.25 7.51878 12.0188 8.75 10.5 8.75H8.75V11.1143C9.76431 11.4328 10.5 12.3806 10.5 13.5C10.5 14.8807 9.38071 16 8 16C6.61929 16 5.5 14.8807 5.5 13.5C5.5 12.3806 6.23569 11.4328 7.25 11.1143V8.75H5.5C3.98122 8.75 2.75 7.51878 2.75 6V4.88477C1.73584 4.56613 1 3.61933 1 2.5C1 1.11929 2.11929 0 3.5 0C4.88071 0 6 1.11929 6 2.5C6 3.61933 5.26416 4.56613 4.25 4.88477V6C4.25 6.69036 4.80964 7.25 5.5 7.25H10.5C11.1904 7.25 11.75 6.69036 11.75 6V4.88477C10.7358 4.56613 10 3.61933 10 2.5C10 1.11929 11.1193 0 12.5 0ZM8 12.5C7.44772 12.5 7 12.9477 7 13.5C7 14.0523 7.44772 14.5 8 14.5C8.55228 14.5 9 14.0523 9 13.5C9 12.9477 8.55228 12.5 8 12.5ZM3.5 1.5C2.94772 1.5 2.5 1.94772 2.5 2.5C2.5 3.05228 2.94772 3.5 3.5 3.5C4.05228 3.5 4.5 3.05228 4.5 2.5C4.5 1.94772 4.05228 1.5 3.5 1.5ZM12.5 1.5C11.9477 1.5 11.5 1.94772 11.5 2.5C11.5 3.05228 11.9477 3.5 12.5 3.5C13.0523 3.5 13.5 3.05228 13.5 2.5C13.5 1.94772 13.0523 1.5 12.5 1.5Z" fill="currentColor"></path>
</svg></button><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 border-alpha-400 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 bg-background-subtle text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus-visible:bg-gray-100 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] h-7 w-7 rounded-md" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="radix-«r11m»" data-state="closed"><div class="relative grid overflow-visible" style="transition-property: width, height; transition-duration: 0s; transition-timing-function: cubic-bezier(0.3, 0.1, 0.1, 0.95); transition-delay: 0ms; will-change: width, height; place-items: center; place-content: center; width: auto; height: auto;"><div class="grid-stack" style="will-change: opacity, transform; transform: none; opacity: 1;"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><g clip-path="url(#clip0_872_3147)">
  <path fill-rule="evenodd" clip-rule="evenodd" d="M8 0C3.58 0 0 3.57879 0 7.99729C0 11.5361 2.29 14.5251 5.47 15.5847C5.87 15.6547 6.02 15.4148 6.02 15.2049C6.02 15.0149 6.01 14.3851 6.01 13.7154C4 14.0852 3.48 13.2255 3.32 12.7757C3.23 12.5458 2.84 11.836 2.5 11.6461C2.22 11.4961 1.82 11.1262 2.49 11.1162C3.12 11.1062 3.57 11.696 3.72 11.936C4.44 13.1455 5.59 12.8057 6.05 12.5957C6.12 12.0759 6.33 11.726 6.56 11.5261C4.78 11.3262 2.92 10.6364 2.92 7.57743C2.92 6.70773 3.23 5.98797 3.74 5.42816C3.66 5.22823 3.38 4.40851 3.82 3.30888C3.82 3.30888 4.49 3.09895 6.02 4.1286C6.66 3.94866 7.34 3.85869 8.02 3.85869C8.7 3.85869 9.38 3.94866 10.02 4.1286C11.55 3.08895 12.22 3.30888 12.22 3.30888C12.66 4.40851 12.38 5.22823 12.3 5.42816C12.81 5.98797 13.12 6.69773 13.12 7.57743C13.12 10.6464 11.25 11.3262 9.47 11.5261C9.76 11.776 10.01 12.2558 10.01 13.0056C10.01 14.0752 10 14.9349 10 15.2049C10 15.4148 10.15 15.6647 10.55 15.5847C12.1381 15.0488 13.5182 14.0284 14.4958 12.6673C15.4735 11.3062 15.9996 9.67293 16 7.99729C16 3.57879 12.42 0 8 0Z" fill="currentColor"></path>
  </g>
  <defs>
  <clipPath id="clip0_872_3147">
  <rect width="16" height="16" fill="white"></rect>
  </clipPath>
  </defs></svg></div></div><span class="sr-only">Connect to branch</span></button><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 border-alpha-400 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 bg-background-subtle text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus-visible:bg-gray-100 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] h-7 rounded-[6px] px-2" data-state="closed">Share</button><div class="text-label-14 relative"><button class="group relative flex h-7 min-w-[91px] !cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap rounded-[6px] border px-2 pr-2.5 font-medium text-background border-gray-900 bg-gray-900 hover:border-gray-800 hover:bg-gray-800" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="radix-«r11q»" data-state="closed" style="transition-property: background, color, border-color; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.31, 0.1, 0.08, 0.96); transition-delay: 0ms; will-change: background, color, border-color;"><div class="relative grid overflow-visible" style="transition-property: width, height; transition-duration: 0s; transition-timing-function: cubic-bezier(0.3, 0.1, 0.1, 0.95); transition-delay: 0ms; will-change: width, height; place-items: center; place-content: center; width: auto; height: auto;"><div class="grid-stack" style="will-change: opacity, transform; transform: none; opacity: 1;"><span class="flex items-center justify-center gap-1.5">Publish<svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.0607 6.74999L11.5303 7.28032L8.7071 10.1035C8.31657 10.4941 7.68341 10.4941 7.29288 10.1035L4.46966 7.28032L3.93933 6.74999L4.99999 5.68933L5.53032 6.21966L7.99999 8.68933L10.4697 6.21966L11 5.68933L12.0607 6.74999Z" fill="currentColor"></path></svg></span></div></div></button></div><div class="flex items-center gap-2"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 focus-visible:bg-alpha-200 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-3 has-[&gt;svg]:px-3 has-[&gt;kbd]:pr-[6px] rounded-full hover:bg-alpha-400 focus:bg-alpha-400 size-fit border-0 p-0.5" data-testid="user-menu-toggle" type="button" id="radix-«rv7»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><span class="bg-alpha-400 relative flex shrink-0 select-none items-center justify-center overflow-hidden after:absolute after:inset-0 after:border after:mix-blend-darken dark:after:mix-blend-lighten text-sm after:rounded-lg [&amp;_svg]:size-6 size-6 rounded-full"><img class="h-full w-full object-cover aspect-auto" alt="Avatar" title="" src="https://vercel.com/api/www/avatar/7lt6TSnsYCnA8lbHqzNbss3u" style="background-image: url(&quot;https://vercel.com/api/www/avatar/7lt6TSnsYCnA8lbHqzNbss3u&quot;); background-size: cover;"></span></button></div></div></header><div class="w-screen !overflow-visible md:px-2 md:pb-2" id="block-panel-group" style="display:flex;flex-direction:row;height:100%;overflow:hidden;width:100%" data-panel-group="" data-panel-group-direction="horizontal" data-panel-group-id="block-panel-group"><div class="relative h-full min-w-[18.5rem] border-x-0 border-b-0 material-medium md:border-x md:border-b mr-1" id="block-panel-left" style="flex: 32.3 1 0px; overflow: hidden;" data-panel="" data-panel-group-id="block-panel-group" data-panel-id="block-panel-left" data-panel-size="32.3"><div class="relative flex h-full flex-col"><div class="border-alpha-200 flex h-12 items-center gap-2 border-b px-3"><div class="relative flex w-fit min-w-0 flex-1 items-center gap-2 overflow-x-auto"><button class="font-regular group h-7 max-w-56 select-none whitespace-nowrap rounded-md px-2 text-sm font-medium transition-all bg-alpha-200 text-gray-900" data-testid="tab-file-button" data-active-tab="true"><div class="truncate">Chat</div></button><button class="font-regular group h-7 max-w-56 select-none whitespace-nowrap rounded-md px-2 text-sm font-medium transition-all hover:bg-alpha-200 bg-transparent text-gray-500" data-testid="tab-file-button" data-active-tab="false" data-state="closed"><div class="truncate">Design</div></button></div></div><div class="relative flex h-full min-w-0 flex-1 flex-col" data-testid="full-chat"><div aria-roledescription="chat messages" class="relative size-full" data-testid="chat-messages-container" id="scroll-container" role="list" style="contain: strict;"><div class="from-background via-background/75 pointer-events-none absolute left-0 right-4 top-0 z-10 h-8 bg-gradient-to-b to-transparent transition-opacity opacity-0"></div><div class="relative h-full w-full overflow-y-auto border-t border-transparent transition-opacity duration-150 ease-in" id="scroll-inner-container" style="overflow-anchor: none;"><div class="absolute inset-x-0 top-0 h-1.5 w-full"></div><div class="group/message-list mx-auto w-full max-w-3xl [&amp;_div[data-is-last=true]]:pb-7"><div style="overflow-anchor: none; flex: 0 0 auto; position: relative; visibility: hidden; width: 100%; height: 509.969px;"><div style="position: absolute; width: 100%; left: 0px; top: 0px; visibility: visible;"><div class="flex w-full px-4 py-3 empty:hidden [&amp;&gt;div]:w-full" data-is-first="true" data-is-last="false"><div class="group w-full gap-2" data-touch-active="false" data-testid="message" role="listitem" id="nwzc423VSo8eM6sJobRBTNMkGdJOstyk"><div class="relative flex items-start gap-2"><a class="flex items-center" href="#nwzc423VSo8eM6sJobRBTNMkGdJOstyk"><span class="bg-alpha-400 relative flex shrink-0 select-none items-center justify-center overflow-hidden after:absolute after:inset-0 after:border after:mix-blend-darken dark:after:mix-blend-lighten size-6 rounded-lg text-xs after:rounded-lg [&amp;_svg]:size-4"><img class="h-full w-full object-cover aspect-auto" alt="Avatar" title="" src="https://vercel.com/api/www/avatar/7lt6TSnsYCnA8lbHqzNbss3u" style="background-image: url(&quot;https://vercel.com/api/www/avatar/7lt6TSnsYCnA8lbHqzNbss3u&quot;); background-size: cover;"></span></a><div class="min-w-0 flex-1 translate-y-[0.5px]"><div class="flex flex-1 -translate-x-1 flex-col items-stretch gap-2"><div class="prose prose-sm prose-gray min-w-0 break-words w-full pl-1"><p>I want you to create app that print atef at the middle of the page</p></div><div class="pointer-events-none absolute inset-y-0 right-0 z-10"><div class="bg-background w-fit items-center gap-1 rounded-[10px] p-1 shadow-sm pointer-events-auto sticky top-3 flex -translate-y-1.5 opacity-0 group-hover:opacity-100 has-[[data-state='delayed-open']]:opacity-100 has-[[data-state='instant-open']]:opacity-100 has-[[data-state=open]]:opacity-100 md:top-5 [[data-touch-active=true]_&amp;]:opacity-100"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 has-[&gt;kbd]:pr-1 hover:bg-alpha-200 focus:bg-alpha-200 focus-visible:bg-alpha-200 h-6 min-w-6 rounded-md px-1 text-sm text-gray-500 hover:text-gray-900 focus:text-gray-900 focus-visible:text-gray-900 has-[&gt;kbd]:gap-[6px] has-[&gt;svg]:px-1 author-action" aria-label="Edit Message" data-state="closed"><span aria-hidden="true"><svg class="pointer-events-none" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.75 0.189331L12.2803 0.719661L15.2803 3.71966L15.8107 4.24999L15.2803 4.78032L5.15901 14.9016C4.45575 15.6049 3.50192 16 2.50736 16H0.75H0V15.25V13.4926C0 12.4981 0.395088 11.5442 1.09835 10.841L11.2197 0.719661L11.75 0.189331ZM11.75 2.31065L9.81066 4.24999L11.75 6.18933L13.6893 4.24999L11.75 2.31065ZM2.15901 11.9016L8.75 5.31065L10.6893 7.24999L4.09835 13.841C3.67639 14.2629 3.1041 14.5 2.50736 14.5H1.5V13.4926C1.5 12.8959 1.73705 12.3236 2.15901 11.9016ZM9 16H16V14.5H9V16Z" fill="currentColor"></path></svg></span></button><div data-orientation="horizontal" role="none" class="shrink-0 bg-alpha-400 h-5 w-px author-action"></div><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 has-[&gt;kbd]:pr-1 hover:bg-alpha-200 focus:bg-alpha-200 focus-visible:bg-alpha-200 h-6 min-w-6 rounded-md px-1 text-sm text-gray-500 hover:text-gray-900 focus:text-gray-900 focus-visible:text-gray-900 has-[&gt;kbd]:gap-[6px] has-[&gt;svg]:px-1 author-action" aria-label="Delete Message" data-state="closed"><span aria-hidden="true"><svg class="pointer-events-none" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.75 2.75C6.75 2.05964 7.30964 1.5 8 1.5C8.69036 1.5 9.25 2.05964 9.25 2.75V3H6.75V2.75ZM5.25 3V2.75C5.25 1.23122 6.48122 0 8 0C9.51878 0 10.75 1.23122 10.75 2.75V3H12.9201H14.25H15V4.5H14.25H13.8846L13.1776 13.6917C13.0774 14.9942 11.9913 16 10.6849 16H5.31508C4.00874 16 2.92263 14.9942 2.82244 13.6917L2.11538 4.5H1.75H1V3H1.75H3.07988H5.25ZM4.31802 13.5767L3.61982 4.5H12.3802L11.682 13.5767C11.6419 14.0977 11.2075 14.5 10.6849 14.5H5.31508C4.79254 14.5 4.3581 14.0977 4.31802 13.5767Z" fill="currentColor"></path></svg></span></button><div data-orientation="horizontal" role="none" class="shrink-0 bg-alpha-400 h-5 w-px author-action"></div><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 has-[&gt;kbd]:pr-1 hover:bg-alpha-200 focus:bg-alpha-200 focus-visible:bg-alpha-200 h-6 min-w-6 rounded-md px-1 text-sm text-gray-500 hover:text-gray-900 focus:text-gray-900 focus-visible:text-gray-900 has-[&gt;kbd]:gap-[6px] has-[&gt;svg]:px-1" aria-label="Copy Message" data-state="closed"><span aria-hidden="true"><svg class="pointer-events-none" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M2.75 0.5C1.7835 0.5 1 1.2835 1 2.25V9.75C1 10.7165 1.7835 11.5 2.75 11.5H3.75H4.5V10H3.75H2.75C2.61193 10 2.5 9.88807 2.5 9.75V2.25C2.5 2.11193 2.61193 2 2.75 2H8.25C8.38807 2 8.5 2.11193 8.5 2.25V3H10V2.25C10 1.2835 9.2165 0.5 8.25 0.5H2.75ZM7.75 4.5C6.7835 4.5 6 5.2835 6 6.25V13.75C6 14.7165 6.7835 15.5 7.75 15.5H13.25C14.2165 15.5 15 14.7165 15 13.75V6.25C15 5.2835 14.2165 4.5 13.25 4.5H7.75ZM7.5 6.25C7.5 6.11193 7.61193 6 7.75 6H13.25C13.3881 6 13.5 6.11193 13.5 6.25V13.75C13.5 13.8881 13.3881 14 13.25 14H7.75C7.61193 14 7.5 13.8881 7.5 13.75V6.25Z" fill="currentColor"></path></svg></span></button></div></div></div></div></div></div></div></div><div style="position: absolute; width: 100%; left: 0px; top: 72px; visibility: visible;"><div class="flex w-full px-4 py-3 empty:hidden [&amp;&gt;div]:w-full" data-is-first="false" data-is-last="true"><div id="«r104»" class=""><div class="group w-full gap-2" data-touch-active="false" data-testid="message" role="listitem" id="8JL7B2cktR0OgNgHDqSjKTfGxj9iXDRL"><div class="relative flex items-start gap-2"><a class="flex items-center" href="#8JL7B2cktR0OgNgHDqSjKTfGxj9iXDRL"><span aria-hidden="true" class="relative size-6 items-center justify-center overflow-visible"><span class="absolute inset-0 flex items-center justify-center"><svg class="h-full min-w-[25px] -translate-x-px transition-all duration-500 darken opacity-0 v0-loader" fill="none" height="18" viewBox="15.5 41.5 100 41" width="40" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="v-clip-«r10b»"><rect height="98" width="128" x="0" y="46"></rect></clipPath></defs><g clip-path="url(#v-clip-«r10b»)"><path class="bg" d="M 15 38 C 18.011 41.4115 41.0275 67.4845 48.5 77.3 c 5.9 6.8 5.8 6.7 5.8 -1.6 C 54.3 69.651 54.3 42.8741 54.3 42.8741"></path><path class="fg" d="M 15 38 C 18.011 41.4115 41.0275 67.4845 48.5 77.3 c 5.9 6.8 5.8 6.7 5.8 -1.6 C 54.3 69.651 54.3 42.8741 54.3 42.8741" id="v" pathLength="1"></path></g><path class="bg" d="M 102.9 48.5 L 75.7 75.2"></path><path class="fg" d="M 102.9 48.5 L 75.7 75.2" id="o-slash" pathLength="1"></path><path class="bg" d="M73.4653 41.7309L97.3029 41.7309C101.815 41.7309 109.905 46.2887 109.905 54.1283V77.1615"></path><path class="fg" d="M73.4653 41.7309L97.3029 41.7309C101.815 41.7309 109.905 46.2887 109.905 54.1283V77.1615" id="o-top" pathLength="0.99"></path><path class="bg" d="M104.996 81.8855L81.0314 81.8855C75.5619 81.8855 68.5885 76.5073 68.5885 69.1236L68.5885 46.2209"></path><path class="fg" d="M104.996 81.8855L81.0314 81.8855C75.5619 81.8855 68.5885 76.5073 68.5885 69.1236L68.5885 46.2209" id="o-bottom" pathLength="0.99"></path></svg></span><span class="absolute inset-0 flex items-center justify-center"><svg fill="currentColor" viewBox="0 0 40 20" xmlns="http://www.w3.org/2000/svg" class="h-full min-w-[25px] -translate-x-px text-black transition-opacity duration-500 opacity-100"><path d="M23.3919 0H32.9188C36.7819 0 39.9136 3.13165 39.9136 6.99475V16.0805H36.0006V6.99475C36.0006 6.90167 35.9969 6.80925 35.9898 6.71766L26.4628 16.079C26.4949 16.08 26.5272 16.0805 26.5595 16.0805H36.0006V19.7762H26.5595C22.6964 19.7762 19.4788 16.6139 19.4788 12.7508V3.68923H23.3919V12.7508C23.3919 12.9253 23.4054 13.0977 23.4316 13.2668L33.1682 3.6995C33.0861 3.6927 33.003 3.68923 32.9188 3.68923H23.3919V0Z"></path><path d="M13.7688 19.0956L0 3.68759H5.53933L13.6231 12.7337V3.68759H17.7535V17.5746C17.7535 19.6705 15.1654 20.6584 13.7688 19.0956Z"></path></svg></span></span></a><div class="min-w-0 flex-1 translate-y-[0.5px]"><div class="flex min-w-0 flex-1 flex-col items-stretch gap-4"><div class="flex-1 text-sm"><div class="w-full"><div class="prose prose-sm prose-gray min-w-0 break-words" data-seg="root"><div class="text-gray-500 [&amp;:not(:first-child)]:-mt-1 [&amp;_+_.block-preview]:mt-4" data-seg="skip" data-orientation="vertical"><div data-state="closed" data-orientation="vertical"><button type="button" aria-controls="radix-«r10m»" aria-expanded="false" data-state="closed" data-orientation="vertical" id="radix-«r10l»" class="group/trigger w-full" data-radix-collection-item=""><div class="flex" style="opacity: 1; will-change: opacity;"><div class="group/thinking flex w-full min-w-0 flex-1 flex-row items-center gap-1 text-sm"><div class="transition-colors group-hover/thinking:text-gray-900">Thought for 2 seconds</div><div class="translate-y-[1px] transition-all group-[&amp;[data-state=open]]/trigger:rotate-180"><svg class="!text-gray-500 transition-colors group-hover/thinking:!text-gray-900" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.0607 6.74999L11.5303 7.28032L8.7071 10.1035C8.31657 10.4941 7.68341 10.4941 7.29288 10.1035L4.46966 7.28032L3.93933 6.74999L4.99999 5.68933L5.53032 6.21966L7.99999 8.68933L10.4697 6.21966L11 5.68933L12.0607 6.74999Z" fill="currentColor"></path></svg></div></div></div></button><div data-state="closed" id="radix-«r10m»" role="region" aria-labelledby="radix-«r10l»" data-orientation="vertical" class="group/content data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up overflow-hidden pt-2" style="--radix-accordion-content-height: var(--radix-collapsible-content-height); --radix-accordion-content-width: var(--radix-collapsible-content-width); --radix-collapsible-content-height: 191.96875px; --radix-collapsible-content-width: 610.609375px;" hidden=""></div></div></div><p data-seg="«r118»" style=""><span data-seg="«r119»" style="">I'll create a simple app that displays "atef" in the center of the page.</span></p><div class="block-preview flex flex-col gap-3 [&amp;:not(:last-child)]:mb-4" data-seg="«r11u»" style=""><div data-testid="block-preview" class="not-prose group/block-preview bg-background flex w-full max-w-full cursor-pointer select-none flex-col justify-between overflow-hidden rounded-md border shadow-[0px_2px_3px_-1px_hsla(0,0%,0%,0.04)] transition-all ease-in-out md:w-[400px] ring-alpha-400 border-gray-500 ring-2"><div class="@container/block-preview-header flex h-9 w-full items-center justify-between gap-3 p-2 border-alpha-200 border-b"><div class="flex items-center gap-2 text-sm font-medium text-gray-900"><div class="flex items-center gap-1 whitespace-nowrap text-[13px] font-medium text-gray-800"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 size-5 rounded-sm"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.0607 6.74999L11.5303 7.28032L8.7071 10.1035C8.31657 10.4941 7.68341 10.4941 7.29288 10.1035L4.46966 7.28032L3.93933 6.74999L4.99999 5.68933L5.53032 6.21966L7.99999 8.68933L10.4697 6.21966L11 5.68933L12.0607 6.74999Z" fill="currentColor"></path></svg></button>Version 1</div></div><div class="flex items-center gap-2"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] pointer-events-none h-5 rounded-sm px-1.5 text-xs text-gray-600">Latest</button><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 border-alpha-400 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 bg-background-subtle text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus-visible:bg-gray-100 has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] h-5 rounded-sm px-1.5 text-xs" disabled="">Viewing</button></div></div><div class="bg-muted overflow-hidden" style="opacity: 1; height: auto;"><div class="flex w-full flex-col overflow-hidden rounded-md py-1.5 pl-2 pr-2.5 text-left text-gray-500"><div class="flex h-5 w-full min-w-0 items-center gap-2 text-[13px]"><div class="flex size-5 shrink-0 items-center justify-center"><svg class="size-3 text-gray-400" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8C0 3.58172 3.58172 0 8 0C12.4183 0 16 3.58172 16 8ZM11.5303 6.53033L12.0607 6L11 4.93934L10.4697 5.46967L6.5 9.43934L5.53033 8.46967L5 7.93934L3.93934 9L4.46967 9.53033L5.96967 11.0303C6.26256 11.3232 6.73744 11.3232 7.03033 11.0303L11.5303 6.53033Z" fill="currentColor"></path></svg></div><div class="group/file flex w-full min-w-0 items-center justify-between gap-2" role="button" tabindex="0"><div class="flex-1 cursor-pointer truncate text-left group-hover/file:underline">app/page.tsx</div><div class="font-mono text-xs text-gray-500">Generated</div></div></div></div></div></div></div><p data-seg="«r131»" style=""><span data-seg="«r132»" style="">This app creates a simple page that displays "atef" perfectly centered both horizontally and vertically on the screen. The text uses a large, bold font and the page takes up the full viewport height to ensure proper centering.</span></p></div></div></div><div class="items-center gap-1 flex"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-600 hover:text-gray-900 focus:text-gray-900" data-state="closed"><span aria-hidden="true"><span class="grid [&amp;&gt;*]:[grid-area:1/1] "><span style="opacity: 1; will-change: opacity;"><svg class="copy-icon overflow-visible" fill="currentColor" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><style>.copy-icon {
            * {
              transition: transform 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95), d 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95);
            }
          }
          button:has(.copy-icon):hover, button:has(.copy-icon):focus-visible {
            .left {
              d: path("M 2.75 0.5 C 1.7835 0.5 1 1.2835 1 2.25 V 9.75 C 1 10.7165 1.7835 11.5 2.75 11.5 H 3.75 H 6.5 V 10 H 3.75 H 2.75 C 2.6119 10 2.5 9.8881 2.5 9.75 V 2.25 C 2.5 2.1119 2.6119 2 2.75 2 H 8.25 C 8.3881 2 8.5 2.1119 8.5 2.25 V 5 H 10 V 2.25 C 10 1.2835 9.2165 0.5 8.25 0.5 H 2.75 Z");
              transform: translate(-1px, -1px);
            }
            .right {
              transform: translate(1px, 1px);
            }
          }</style><path class="left" clip-rule="evenodd" d="M2.75 0.5C1.7835 0.5 1 1.2835 1 2.25V9.75C1 10.7165 1.7835 11.5 2.75 11.5H3.75H4.5V10H3.75H2.75C2.61193 10 2.5 9.88807 2.5 9.75V2.25C2.5 2.11193 2.61193 2 2.75 2H8.25C8.38807 2 8.5 2.11193 8.5 2.25V3H10V2.25C10 1.2835 9.2165 0.5 8.25 0.5H2.75Z" fill="currentColor" fill-rule="evenodd"></path><path class="right" clip-rule="evenodd" d="M7.75 4.5C6.7835 4.5 6 5.2835 6 6.25V13.75C6 14.7165 6.7835 15.5 7.75 15.5H13.25C14.2165 15.5 15 14.7165 15 13.75V6.25C15 5.2835 14.2165 4.5 13.25 4.5H7.75ZM7.5 6.25C7.5 6.11193 7.61193 6 7.75 6H13.25C13.3881 6 13.5 6.11193 13.5 6.25V13.75C13.5 13.8881 13.3881 14 13.25 14H7.75C7.61193 14 7.5 13.8881 7.5 13.75V6.25Z" fill="currentColor" fill-rule="evenodd"></path></svg></span></span></span></button><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-600 hover:text-gray-900 focus:text-gray-900" aria-label="Retry Message" data-state="closed"><span class="transition-none" style="opacity: 1; transform: none;"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" aria-hidden="true" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.00002 1.25C5.33749 1.25 3.02334 2.73677 1.84047 4.92183L1.48342 5.58138L2.80253 6.29548L3.15958 5.63592C4.09084 3.91566 5.90986 2.75 8.00002 2.75C10.4897 2.75 12.5941 4.40488 13.2713 6.67462H11.8243H11.0743V8.17462H11.8243H15.2489C15.6631 8.17462 15.9989 7.83883 15.9989 7.42462V4V3.25H14.4989V4V5.64468C13.4653 3.06882 10.9456 1.25 8.00002 1.25ZM1.50122 10.8555V12.5V13.25H0.0012207V12.5V9.07538C0.0012207 8.66117 0.337007 8.32538 0.751221 8.32538H4.17584H4.92584V9.82538H4.17584H2.72876C3.40596 12.0951 5.51032 13.75 8.00002 13.75C10.0799 13.75 11.8912 12.5958 12.8266 10.8895L13.1871 10.2318L14.5025 10.9529L14.142 11.6105C12.9539 13.7779 10.6494 15.25 8.00002 15.25C5.05453 15.25 2.53485 13.4313 1.50122 10.8555Z" fill="currentColor"></path></svg></span></button><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-600 hover:text-gray-900 focus:text-gray-900" aria-label="Upvote" data-state="closed"><span class="transition-none" style="opacity: 1; transform: none;"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" aria-hidden="true" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.89531 2.23972C6.72984 2.12153 6.5 2.23981 6.5 2.44315V5.25001C6.5 6.21651 5.7165 7.00001 4.75 7.00001H2.5V13.5H12.1884C12.762 13.5 13.262 13.1096 13.4011 12.5532L14.4011 8.55318C14.5984 7.76425 14.0017 7.00001 13.1884 7.00001H9.25H8.5V6.25001V3.51458C8.5 3.43384 8.46101 3.35807 8.39531 3.31114L6.89531 2.23972ZM5 2.44315C5 1.01975 6.6089 0.191779 7.76717 1.01912L9.26717 2.09054C9.72706 2.41904 10 2.94941 10 3.51458V5.50001H13.1884C14.9775 5.50001 16.2903 7.18133 15.8563 8.91698L14.8563 12.917C14.5503 14.1412 13.4503 15 12.1884 15H1.75H1V14.25V6.25001V5.50001H1.75H4.75C4.88807 5.50001 5 5.38808 5 5.25001V2.44315Z" fill="currentColor"></path></svg></span></button><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-600 hover:text-gray-900 focus:text-gray-900" aria-label="Downvote Response" data-state="closed"><span class="transition-none" style="opacity: 1; transform: none;"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" aria-hidden="true" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.89531 13.7603C6.72984 13.8785 6.5 13.7602 6.5 13.5569V10.75C6.5 9.7835 5.7165 9 4.75 9H2.5V2.5H12.1884C12.762 2.5 13.262 2.89037 13.4011 3.44683L14.4011 7.44683C14.5984 8.23576 14.0017 9 13.1884 9H9.25H8.5V9.75V12.4854C8.5 12.5662 8.46101 12.6419 8.39531 12.6889L6.89531 13.7603ZM5 13.5569C5 14.9803 6.6089 15.8082 7.76717 14.9809L9.26717 13.9095C9.72706 13.581 10 13.0506 10 12.4854V10.5H13.1884C14.9775 10.5 16.2903 8.81868 15.8563 7.08303L14.8563 3.08303C14.5503 1.85882 13.4503 1 12.1884 1H1.75H1V1.75V9.75V10.5H1.75H4.75C4.88807 10.5 5 10.6119 5 10.75V13.5569Z" fill="currentColor"></path></svg></span></button></div></div></div></div></div></div></div></div></div></div><div class="absolute inset-x-0 bottom-0 h-px w-full"></div></div></div><div class="group/form-container content-center"><div id="prompt-actions" class="contain-inline-size mx-auto max-w-3xl px-2 md:px-3"><div data-seg="«r139»" data-slot="prompt-actions-container" class="bg-background relative rounded-lg pb-2.5 pt-2 [&amp;_[data-slot=integrations-connect-button]&gt;div]:!w-full [&amp;_[data-slot=integrations-connect-button]]:w-fit [&amp;_button]:h-7 [&amp;_button]:rounded-lg" style="opacity: 1; will-change: opacity, transform; transform: none;"><div class="from-background absolute -top-8 left-0 right-2 z-10 h-8 bg-gradient-to-t to-transparent"></div><div class="flex flex-row items-center justify-between"><h3 class="w-fit self-start px-0.5 py-1 text-xs text-gray-500">Suggestions</h3><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 text-sm has-[&gt;kbd]:gap-3 has-[&gt;kbd]:pr-[6px] rounded-lg aspect-square h-5 px-0 text-gray-500 has-[&gt;svg]:px-0" aria-label="Close banner"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.96966 11.0303L10.5 11.5607L11.5607 10.5L11.0303 9.96966L9.06065 7.99999L11.0303 6.03032L11.5607 5.49999L10.5 4.43933L9.96966 4.96966L7.99999 6.93933L6.03032 4.96966L5.49999 4.43933L4.43933 5.49999L4.96966 6.03032L6.93933 7.99999L4.96966 9.96966L4.43933 10.5L5.49999 11.5607L6.03032 11.0303L7.99999 9.06065L9.96966 11.0303Z" fill="currentColor"></path></svg><span class="sr-only">Close suggestions</span></button></div><div class="relative"><div dir="ltr" class="relative overflow-hidden" style="position: relative; --radix-scroll-area-corner-width: 0px; --radix-scroll-area-corner-height: 0px;"><style>[data-radix-scroll-area-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-scroll-area-viewport]::-webkit-scrollbar{display:none}</style><div data-radix-scroll-area-viewport="" class="h-full w-full rounded-[inherit]" style="overflow: scroll;"><div style="min-width: 100%; display: table;"><div class="relative flex w-fit gap-2 py-1.5 pr-1"><div class="absolute inset-y-0 left-0 w-1.5"></div><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 border-alpha-400 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 bg-background-subtle text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus-visible:bg-gray-100 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] h-7 w-[144px] select-none rounded-md" data-slot="integrations-connect-button"><div class="relative grid overflow-visible" style="transition-property: width, height; transition-duration: 0s; transition-timing-function: cubic-bezier(0.3, 0.1, 0.1, 0.95); transition-delay: 0ms; will-change: width, height; place-items: center; place-content: center; width: auto; height: auto;"><div class="grid-stack" style="will-change: opacity, transform; transform: none; opacity: 1;"><span class="flex items-center gap-1"><div class="relative overflow-visible" style="width: 46px; height: 18px;"><div class="absolute flex" style="transform: translateX(0px); transition-property: transform; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.27, 0.04, 0.27, 0.97); transition-delay: 0ms; will-change: auto;"><div class="absolute rounded-full" style="width: 18px; height: 18px; left: 0px; transform: scale(1); opacity: 1; pointer-events: auto; transition-property: opacity, transform; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.27, 0.04, 0.27, 0.97); transition-delay: 0ms; will-change: auto;"><div class="bg-background flex h-full w-full items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-gray-200"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="0" width="16" height="16" rx="8" fill="#18181B"></rect><path fill-rule="evenodd" clip-rule="evenodd" d="M3.60645 5.13072C3.60645 4.29017 4.28784 3.60876 5.12838 3.60876H10.9117C11.7523 3.60876 12.4336 4.29017 12.4336 5.13072V10.0495C12.4336 10.9191 11.3332 11.2965 10.7995 10.6099L9.13105 8.46362V11.0663C9.13105 11.8228 8.51779 12.4361 7.76132 12.4361H5.12838C4.28784 12.4361 3.60645 11.7547 3.60645 10.9141V5.13072ZM5.12838 4.82633C4.96027 4.82633 4.82399 4.96261 4.82399 5.13072V10.9141C4.82399 11.0822 4.96027 11.2185 5.12838 11.2185H7.80699C7.89102 11.2185 7.9135 11.1504 7.9135 11.0663V7.57609C7.9135 6.70648 9.01392 6.32907 9.54761 7.01564L11.2161 9.16197V5.13072C11.2161 4.96261 11.232 4.82633 11.0639 4.82633H5.12838Z" fill="#12FFF7"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M3.60645 5.13072C3.60645 4.29017 4.28784 3.60876 5.12838 3.60876H10.9117C11.7523 3.60876 12.4336 4.29017 12.4336 5.13072V10.0495C12.4336 10.9191 11.3332 11.2965 10.7995 10.6099L9.13105 8.46362V11.0663C9.13105 11.8228 8.51779 12.4361 7.76132 12.4361H5.12838C4.28784 12.4361 3.60645 11.7547 3.60645 10.9141V5.13072ZM5.12838 4.82633C4.96027 4.82633 4.82399 4.96261 4.82399 5.13072V10.9141C4.82399 11.0822 4.96027 11.2185 5.12838 11.2185H7.80699C7.89102 11.2185 7.9135 11.1504 7.9135 11.0663V7.57609C7.9135 6.70648 9.01392 6.32907 9.54761 7.01564L11.2161 9.16197V5.13072C11.2161 4.96261 11.232 4.82633 11.0639 4.82633H5.12838Z" fill="url(#paint0_linear_6519_11262)"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M3.60645 5.13072C3.60645 4.29017 4.28784 3.60876 5.12838 3.60876H10.9117C11.7523 3.60876 12.4336 4.29017 12.4336 5.13072V10.0495C12.4336 10.9191 11.3332 11.2965 10.7995 10.6099L9.13105 8.46362V11.0663C9.13105 11.8228 8.51779 12.4361 7.76132 12.4361H5.12838C4.28784 12.4361 3.60645 11.7547 3.60645 10.9141V5.13072ZM5.12838 4.82633C4.96027 4.82633 4.82399 4.96261 4.82399 5.13072V10.9141C4.82399 11.0822 4.96027 11.2185 5.12838 11.2185H7.80699C7.89102 11.2185 7.9135 11.1504 7.9135 11.0663V7.57609C7.9135 6.70648 9.01392 6.32907 9.54761 7.01564L11.2161 9.16197V5.13072C11.2161 4.96261 11.232 4.82633 11.0639 4.82633H5.12838Z" fill="url(#paint1_linear_6519_11262)"></path><path d="M10.9121 3.60876C11.7527 3.60876 12.4341 4.29017 12.4341 5.13072V10.0495C12.4341 10.9191 11.3336 11.2965 10.7999 10.6099L9.13145 8.46362V11.0663C9.13145 11.8228 8.51822 12.4361 7.76172 12.4361C7.84578 12.4361 7.91393 12.3679 7.91393 12.2839V7.57609C7.91393 6.70648 9.01432 6.32907 9.54802 7.01564L11.2165 9.16197V3.91315C11.2165 3.74504 11.0802 3.60876 10.9121 3.60876Z" fill="#B9FFB3"></path><defs><linearGradient id="paint0_linear_6519_11262" x1="12.4336" y1="12.4361" x2="4.67168" y2="3.60887" gradientUnits="userSpaceOnUse"><stop stop-color="#B9FFB3"></stop><stop offset="1" stop-color="#B9FFB3" stop-opacity="0"></stop></linearGradient><linearGradient id="paint1_linear_6519_11262" x1="12.4336" y1="12.4361" x2="7.19057" y2="10.3967" gradientUnits="userSpaceOnUse"><stop stop-color="#1A1A1A" stop-opacity="0.9"></stop><stop offset="1" stop-color="#1A1A1A" stop-opacity="0"></stop></linearGradient></defs></svg></div></div><div class="absolute rounded-full" style="width: 18px; height: 18px; left: 14px; transform: scale(1); opacity: 1; pointer-events: auto; transition-property: opacity, transform; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.27, 0.04, 0.27, 0.97); transition-delay: 0ms; will-change: auto;"><div class="bg-background flex h-full w-full items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-gray-200"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="0" width="16" height="16" rx="8" fill="#18181B"></rect><g clip-path="url(#clip0_6503_14101)"><path d="M8.78261 12.8805C8.53205 13.2061 8.02401 13.0277 8.01797 12.612L7.92969 6.53137H11.8921C12.6097 6.53137 13.01 7.38672 12.5637 7.9667L8.78261 12.8805Z" fill="url(#paint0_linear_6503_14101)"></path><path d="M8.78261 12.8805C8.53205 13.2061 8.02401 13.0277 8.01797 12.612L7.92969 6.53137H11.8921C12.6097 6.53137 13.01 7.38672 12.5637 7.9667L8.78261 12.8805Z" fill="url(#paint1_linear_6503_14101)" fill-opacity="0.2"></path><path d="M7.17088 3.09614C7.42145 2.77051 7.9295 2.94893 7.93553 3.36467L7.97422 9.44525H4.06144C3.34373 9.44525 2.94344 8.5899 3.38974 8.00992L7.17088 3.09614Z" fill="#3ECF8E"></path></g><defs><linearGradient id="paint0_linear_6503_14101" x1="7.92969" y1="7.87959" x2="11.4836" y2="9.32409" gradientUnits="userSpaceOnUse"><stop stop-color="#249361"></stop><stop offset="1" stop-color="#3ECF8E"></stop></linearGradient><linearGradient id="paint1_linear_6503_14101" x1="6.36839" y1="5.6738" x2="8.05436" y2="8.74958" gradientUnits="userSpaceOnUse"><stop></stop><stop offset="1" stop-opacity="0"></stop></linearGradient><clipPath id="clip0_6503_14101"><rect width="9.60018" height="10.182" fill="white" transform="translate(3.2002 2.90906)"></rect></clipPath></defs></svg></div></div><div class="absolute rounded-full" style="width: 18px; height: 18px; left: 28px; transform: scale(1); opacity: 1; pointer-events: auto; transition-property: opacity, transform; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.27, 0.04, 0.27, 0.97); transition-delay: 0ms; will-change: auto;"><div class="bg-background flex h-full w-full items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-gray-200"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 8.00001C0 3.58193 3.58192 0.000366211 8 0.000366211V0.000366211C12.4181 0.000366211 16 3.58193 16 8.00001V8.00001C16 12.4181 12.4181 15.9997 8 15.9997V15.9997C3.58192 15.9997 0 12.4181 0 8.00001V8.00001Z" fill="#18181B"></path><path d="M11.6702 4.24481C10.0485 2.58555 7.41938 2.58555 5.79776 4.24481C4.17614 5.90408 4.17614 8.59428 5.79776 10.2536L6.5318 9.50247C5.3156 8.25801 5.3156 6.24035 6.5318 4.99592C7.74802 3.75146 9.7199 3.75146 10.9361 4.99592L11.6702 4.24481Z" fill="black"></path><path d="M10.2025 5.7474C9.39174 4.91778 8.07712 4.91778 7.26632 5.7474C6.4555 6.57705 6.4555 7.92214 7.26632 8.75176L8.00037 8.00068C7.59496 7.58586 7.59496 6.91332 8.00037 6.49849C8.40577 6.08367 9.06305 6.08367 9.46848 6.49849L10.2025 5.7474Z" fill="black"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M10.202 11.7552C8.58039 13.4144 5.95122 13.4144 4.32959 11.7552L5.06364 11.0041C6.27986 12.2486 8.25174 12.2486 9.46795 11.0041C10.6842 9.75966 10.6842 7.742 9.46795 6.49754L10.202 5.74646C11.8236 7.40573 11.8236 10.0959 10.202 11.7552ZM8.73479 10.2531C7.92396 11.0827 6.60939 11.0827 5.79858 10.2531L6.53263 9.50197C6.93803 9.91678 7.59532 9.91678 8.00074 9.50197C8.40614 9.08714 8.40614 8.41459 8.00074 7.99978L8.73479 7.2487C9.54559 8.07832 9.54559 9.42343 8.73479 10.2531Z" fill="#58C591"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M5.79825 4.24499C7.41987 2.58573 10.049 2.58573 11.6707 4.24499L10.9366 4.9961C9.72039 3.75164 7.74851 3.75164 6.53229 4.9961C5.31609 6.24054 5.31609 8.25819 6.53229 9.50265L5.79825 10.2537C4.17662 8.59447 4.17662 5.90426 5.79825 4.24499ZM7.26632 5.74753C8.07712 4.91791 9.39174 4.91791 10.2025 5.74753L9.46848 6.49862C9.06305 6.0838 8.40577 6.0838 8.00037 6.49862C7.59496 6.91345 7.59496 7.586 8.00037 8.00081L7.26632 8.75189C6.4555 7.92227 6.4555 6.57718 7.26632 5.74753Z" fill="#84DBBD"></path></svg></div></div><div class="absolute rounded-full" style="width: 18px; height: 18px; left: 42px; transform: scale(0.5); opacity: 0; pointer-events: none; transition-property: opacity, transform; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.27, 0.04, 0.27, 0.97); transition-delay: 0ms; will-change: auto;"><div class="bg-background flex h-full w-full items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-gray-200"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 8C0 3.58172 3.58172 0 8 0V0C12.4183 0 16 3.58172 16 8V8C16 12.4183 12.4183 16 8 16V16C3.58172 16 0 12.4183 0 8V8Z" fill="#18181B"></path><path d="M12.1998 9.32958C12.1998 6.90643 10.3194 4.10002 7.9998 4.10002C5.68021 4.10002 3.7998 6.90643 3.7998 9.32958C3.7998 11.7527 5.68021 11.9 7.9998 11.9C10.3194 11.9 12.1998 11.7527 12.1998 9.32958Z" stroke="#D97706" stroke-width="1.5"></path></svg></div></div><div class="absolute rounded-full" style="width: 18px; height: 18px; left: 56px; transform: scale(0.5); opacity: 0; pointer-events: none; transition-property: opacity, transform; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.27, 0.04, 0.27, 0.97); transition-delay: 0ms; will-change: auto;"><div class="bg-background flex h-full w-full items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-gray-200"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="0" width="16" height="16" rx="8" fill="#18181B"></rect><path fill-rule="evenodd" clip-rule="evenodd" d="M3.60645 5.13072C3.60645 4.29017 4.28784 3.60876 5.12838 3.60876H10.9117C11.7523 3.60876 12.4336 4.29017 12.4336 5.13072V10.0495C12.4336 10.9191 11.3332 11.2965 10.7995 10.6099L9.13105 8.46362V11.0663C9.13105 11.8228 8.51779 12.4361 7.76132 12.4361H5.12838C4.28784 12.4361 3.60645 11.7547 3.60645 10.9141V5.13072ZM5.12838 4.82633C4.96027 4.82633 4.82399 4.96261 4.82399 5.13072V10.9141C4.82399 11.0822 4.96027 11.2185 5.12838 11.2185H7.80699C7.89102 11.2185 7.9135 11.1504 7.9135 11.0663V7.57609C7.9135 6.70648 9.01392 6.32907 9.54761 7.01564L11.2161 9.16197V5.13072C11.2161 4.96261 11.232 4.82633 11.0639 4.82633H5.12838Z" fill="#12FFF7"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M3.60645 5.13072C3.60645 4.29017 4.28784 3.60876 5.12838 3.60876H10.9117C11.7523 3.60876 12.4336 4.29017 12.4336 5.13072V10.0495C12.4336 10.9191 11.3332 11.2965 10.7995 10.6099L9.13105 8.46362V11.0663C9.13105 11.8228 8.51779 12.4361 7.76132 12.4361H5.12838C4.28784 12.4361 3.60645 11.7547 3.60645 10.9141V5.13072ZM5.12838 4.82633C4.96027 4.82633 4.82399 4.96261 4.82399 5.13072V10.9141C4.82399 11.0822 4.96027 11.2185 5.12838 11.2185H7.80699C7.89102 11.2185 7.9135 11.1504 7.9135 11.0663V7.57609C7.9135 6.70648 9.01392 6.32907 9.54761 7.01564L11.2161 9.16197V5.13072C11.2161 4.96261 11.232 4.82633 11.0639 4.82633H5.12838Z" fill="url(#paint0_linear_6519_11262)"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M3.60645 5.13072C3.60645 4.29017 4.28784 3.60876 5.12838 3.60876H10.9117C11.7523 3.60876 12.4336 4.29017 12.4336 5.13072V10.0495C12.4336 10.9191 11.3332 11.2965 10.7995 10.6099L9.13105 8.46362V11.0663C9.13105 11.8228 8.51779 12.4361 7.76132 12.4361H5.12838C4.28784 12.4361 3.60645 11.7547 3.60645 10.9141V5.13072ZM5.12838 4.82633C4.96027 4.82633 4.82399 4.96261 4.82399 5.13072V10.9141C4.82399 11.0822 4.96027 11.2185 5.12838 11.2185H7.80699C7.89102 11.2185 7.9135 11.1504 7.9135 11.0663V7.57609C7.9135 6.70648 9.01392 6.32907 9.54761 7.01564L11.2161 9.16197V5.13072C11.2161 4.96261 11.232 4.82633 11.0639 4.82633H5.12838Z" fill="url(#paint1_linear_6519_11262)"></path><path d="M10.9121 3.60876C11.7527 3.60876 12.4341 4.29017 12.4341 5.13072V10.0495C12.4341 10.9191 11.3336 11.2965 10.7999 10.6099L9.13145 8.46362V11.0663C9.13145 11.8228 8.51822 12.4361 7.76172 12.4361C7.84578 12.4361 7.91393 12.3679 7.91393 12.2839V7.57609C7.91393 6.70648 9.01432 6.32907 9.54802 7.01564L11.2165 9.16197V3.91315C11.2165 3.74504 11.0802 3.60876 10.9121 3.60876Z" fill="#B9FFB3"></path><defs><linearGradient id="paint0_linear_6519_11262" x1="12.4336" y1="12.4361" x2="4.67168" y2="3.60887" gradientUnits="userSpaceOnUse"><stop stop-color="#B9FFB3"></stop><stop offset="1" stop-color="#B9FFB3" stop-opacity="0"></stop></linearGradient><linearGradient id="paint1_linear_6519_11262" x1="12.4336" y1="12.4361" x2="7.19057" y2="10.3967" gradientUnits="userSpaceOnUse"><stop stop-color="#1A1A1A" stop-opacity="0.9"></stop><stop offset="1" stop-color="#1A1A1A" stop-opacity="0"></stop></linearGradient></defs></svg></div></div><div class="absolute rounded-full" style="width: 18px; height: 18px; left: 70px; transform: scale(0.5); opacity: 0; pointer-events: none; transition-property: opacity, transform; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.27, 0.04, 0.27, 0.97); transition-delay: 0ms; will-change: auto;"><div class="bg-background flex h-full w-full items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-gray-200"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="0" width="16" height="16" rx="8" fill="#18181B"></rect><g clip-path="url(#clip0_6503_14101)"><path d="M8.78261 12.8805C8.53205 13.2061 8.02401 13.0277 8.01797 12.612L7.92969 6.53137H11.8921C12.6097 6.53137 13.01 7.38672 12.5637 7.9667L8.78261 12.8805Z" fill="url(#paint0_linear_6503_14101)"></path><path d="M8.78261 12.8805C8.53205 13.2061 8.02401 13.0277 8.01797 12.612L7.92969 6.53137H11.8921C12.6097 6.53137 13.01 7.38672 12.5637 7.9667L8.78261 12.8805Z" fill="url(#paint1_linear_6503_14101)" fill-opacity="0.2"></path><path d="M7.17088 3.09614C7.42145 2.77051 7.9295 2.94893 7.93553 3.36467L7.97422 9.44525H4.06144C3.34373 9.44525 2.94344 8.5899 3.38974 8.00992L7.17088 3.09614Z" fill="#3ECF8E"></path></g><defs><linearGradient id="paint0_linear_6503_14101" x1="7.92969" y1="7.87959" x2="11.4836" y2="9.32409" gradientUnits="userSpaceOnUse"><stop stop-color="#249361"></stop><stop offset="1" stop-color="#3ECF8E"></stop></linearGradient><linearGradient id="paint1_linear_6503_14101" x1="6.36839" y1="5.6738" x2="8.05436" y2="8.74958" gradientUnits="userSpaceOnUse"><stop></stop><stop offset="1" stop-opacity="0"></stop></linearGradient><clipPath id="clip0_6503_14101"><rect width="9.60018" height="10.182" fill="white" transform="translate(3.2002 2.90906)"></rect></clipPath></defs></svg></div></div><div class="absolute rounded-full" style="width: 18px; height: 18px; left: 84px; transform: scale(0.5); opacity: 0; pointer-events: none; transition-property: opacity, transform; transition-duration: 0ms; transition-timing-function: cubic-bezier(0.27, 0.04, 0.27, 0.97); transition-delay: 0ms; will-change: auto;"><div class="bg-background flex h-full w-full items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-gray-200"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 8.00001C0 3.58193 3.58192 0.000366211 8 0.000366211V0.000366211C12.4181 0.000366211 16 3.58193 16 8.00001V8.00001C16 12.4181 12.4181 15.9997 8 15.9997V15.9997C3.58192 15.9997 0 12.4181 0 8.00001V8.00001Z" fill="#18181B"></path><path d="M11.6702 4.24481C10.0485 2.58555 7.41938 2.58555 5.79776 4.24481C4.17614 5.90408 4.17614 8.59428 5.79776 10.2536L6.5318 9.50247C5.3156 8.25801 5.3156 6.24035 6.5318 4.99592C7.74802 3.75146 9.7199 3.75146 10.9361 4.99592L11.6702 4.24481Z" fill="black"></path><path d="M10.2025 5.7474C9.39174 4.91778 8.07712 4.91778 7.26632 5.7474C6.4555 6.57705 6.4555 7.92214 7.26632 8.75176L8.00037 8.00068C7.59496 7.58586 7.59496 6.91332 8.00037 6.49849C8.40577 6.08367 9.06305 6.08367 9.46848 6.49849L10.2025 5.7474Z" fill="black"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M10.202 11.7552C8.58039 13.4144 5.95122 13.4144 4.32959 11.7552L5.06364 11.0041C6.27986 12.2486 8.25174 12.2486 9.46795 11.0041C10.6842 9.75966 10.6842 7.742 9.46795 6.49754L10.202 5.74646C11.8236 7.40573 11.8236 10.0959 10.202 11.7552ZM8.73479 10.2531C7.92396 11.0827 6.60939 11.0827 5.79858 10.2531L6.53263 9.50197C6.93803 9.91678 7.59532 9.91678 8.00074 9.50197C8.40614 9.08714 8.40614 8.41459 8.00074 7.99978L8.73479 7.2487C9.54559 8.07832 9.54559 9.42343 8.73479 10.2531Z" fill="#58C591"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M5.79825 4.24499C7.41987 2.58573 10.049 2.58573 11.6707 4.24499L10.9366 4.9961C9.72039 3.75164 7.74851 3.75164 6.53229 4.9961C5.31609 6.24054 5.31609 8.25819 6.53229 9.50265L5.79825 10.2537C4.17662 8.59447 4.17662 5.90426 5.79825 4.24499ZM7.26632 5.74753C8.07712 4.91791 9.39174 4.91791 10.2025 5.74753L9.46848 6.49862C9.06305 6.0838 8.40577 6.0838 8.00037 6.49862C7.59496 6.91345 7.59496 7.586 8.00037 8.00081L7.26632 8.75189C6.4555 7.92227 6.4555 6.57718 7.26632 5.74753Z" fill="#84DBBD"></path></svg></div></div></div></div>Add Integration</span></div></div></button><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap text-nowrap outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-input hover:text-accent-foreground border px-2 has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 bg-muted dark:bg-subtle hover:bg-alpha-200 h-7 gap-1 rounded-full border-none !pl-3 !pr-2 text-sm font-normal shadow-sm" data-seg="«r13c»" style="">Change text styling<svg class="!text-gray-600" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="width: 16px; height: 16px; color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.75011 4H6.00011V5.5H6.75011H9.43945L5.46978 9.46967L4.93945 10L6.00011 11.0607L6.53044 10.5303L10.499 6.56182V9.25V10H11.999V9.25V5C11.999 4.44772 11.5512 4 10.999 4H6.75011Z" fill="currentColor"></path></svg></button><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap text-nowrap outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-input hover:text-accent-foreground border px-2 has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 bg-muted dark:bg-subtle hover:bg-alpha-200 h-7 gap-1 rounded-full border-none !pl-3 !pr-2 text-sm font-normal shadow-sm" data-seg="«r13d»" style="">Add background color<svg class="!text-gray-600" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="width: 16px; height: 16px; color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.75011 4H6.00011V5.5H6.75011H9.43945L5.46978 9.46967L4.93945 10L6.00011 11.0607L6.53044 10.5303L10.499 6.56182V9.25V10H11.999V9.25V5C11.999 4.44772 11.5512 4 10.999 4H6.75011Z" fill="currentColor"></path></svg></button><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap text-nowrap outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-input hover:text-accent-foreground border px-2 has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 bg-muted dark:bg-subtle hover:bg-alpha-200 h-7 gap-1 rounded-full border-none !pl-3 !pr-2 text-sm font-normal shadow-sm" data-seg="«r13e»" style="">Add animation<svg class="!text-gray-600" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="width: 16px; height: 16px; color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.75011 4H6.00011V5.5H6.75011H9.43945L5.46978 9.46967L4.93945 10L6.00011 11.0607L6.53044 10.5303L10.499 6.56182V9.25V10H11.999V9.25V5C11.999 4.44772 11.5512 4 10.999 4H6.75011Z" fill="currentColor"></path></svg></button><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap text-nowrap outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-input hover:text-accent-foreground border px-2 has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 bg-muted dark:bg-subtle hover:bg-alpha-200 h-7 gap-1 rounded-full border-none !pl-3 !pr-2 text-sm font-normal shadow-sm" data-seg="«r13f»" style="">Make text interactive<svg class="!text-gray-600" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="width: 16px; height: 16px; color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.75011 4H6.00011V5.5H6.75011H9.43945L5.46978 9.46967L4.93945 10L6.00011 11.0607L6.53044 10.5303L10.499 6.56182V9.25V10H11.999V9.25V5C11.999 4.44772 11.5512 4 10.999 4H6.75011Z" fill="currentColor"></path></svg></button><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap text-nowrap outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-input hover:text-accent-foreground border px-2 has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 bg-muted dark:bg-subtle hover:bg-alpha-200 h-7 gap-1 rounded-full border-none !pl-3 !pr-2 text-sm font-normal shadow-sm" data-seg="«r13g»" style="">Add decorative elements<svg class="!text-gray-600" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="width: 16px; height: 16px; color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.75011 4H6.00011V5.5H6.75011H9.43945L5.46978 9.46967L4.93945 10L6.00011 11.0607L6.53044 10.5303L10.499 6.56182V9.25V10H11.999V9.25V5C11.999 4.44772 11.5512 4 10.999 4H6.75011Z" fill="currentColor"></path></svg></button><div class="absolute inset-y-0 right-0 w-1.5"></div></div></div></div></div><div class="from-background pointer-events-none absolute left-0 top-0 h-full w-36 bg-gradient-to-r from-[28px] to-transparent transition-opacity opacity-0"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-4 text-sm has-[&gt;kbd]:gap-3 has-[&gt;kbd]:pr-[6px] rounded-lg absolute left-0 top-[6px] z-10 aspect-square size-7 text-gray-500 has-[&gt;svg]:px-0 pointer-events-none" inert=""><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.24996 12.0607L8.71963 11.5303L5.89641 8.7071C5.50588 8.31657 5.50588 7.68341 5.89641 7.29288L8.71963 4.46966L9.24996 3.93933L10.3106 4.99999L9.78029 5.53032L7.31062 7.99999L9.78029 10.4697L10.3106 11L9.24996 12.0607Z" fill="currentColor"></path></svg><span class="sr-only">Scroll left</span></button></div><div class="from-background pointer-events-none absolute right-0 top-0 h-full w-36 bg-gradient-to-l from-[28px] to-transparent transition-opacity opacity-100"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-4 text-sm has-[&gt;kbd]:gap-3 has-[&gt;kbd]:pr-[6px] rounded-lg absolute right-0 top-[6px] z-10 aspect-square size-7 text-gray-500 has-[&gt;svg]:px-0 pointer-events-auto"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.74999 3.93933L7.28032 4.46966L10.1035 7.29288C10.4941 7.68341 10.4941 8.31657 10.1035 8.7071L7.28032 11.5303L6.74999 12.0607L5.68933 11L6.21966 10.4697L8.68933 7.99999L6.21966 5.53032L5.68933 4.99999L6.74999 3.93933Z" fill="currentColor"></path></svg><span class="sr-only">Scroll right</span></button></div></div></div></div><div class="relative z-10 flex w-full flex-col bg-background mx-auto max-w-3xl px-2 md:px-3 pb-0 sm:pb-0 md:pb-0"><div class="peer relative rounded-t-xl bg-gray-100 text-gray-600" style="opacity: 1; height: auto; will-change: opacity;"></div><div class="rounded-b-xl peer-has-[.banner-error]:bg-red-50 peer-has-[.banner-regular]:bg-gray-100"><form class="focus-within:border-alpha-600 bg-background-subtle border-alpha-400 relative rounded-xl border shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_8px_-8px_rgba(0,0,0,0.04)] transition-shadow"><div id="scroll-down-button" aria-hidden="true" class="animate-in fade-in slide-in-from-bottom absolute inset-x-0 -top-12 z-10 m-auto flex w-fit items-center justify-center group-has-[[data-slot=prompt-actions-container]]/form-container:-top-20 animate-out fade-out slide-out-to-bottom fill-mode-forwards pointer-events-none"><button class="animate-slowBounce shadow-base bg-background hover:bg-muted size-7 items-center justify-center rounded-full text-gray-500 drop-shadow-md hidden" type="button"><svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" class="size-5"><path d="M3.13523 6.15803C3.3241 5.95657 3.64052 5.94637 3.84197 6.13523L7.5 9.56464L11.158 6.13523C11.3595 5.94637 11.6759 5.95657 11.8648 6.15803C12.0536 6.35949 12.0434 6.67591 11.842 6.86477L7.84197 10.6148C7.64964 10.7951 7.35036 10.7951 7.15803 10.6148L3.15803 6.86477C2.95657 6.67591 2.94637 6.35949 3.13523 6.15803Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg></button></div><div class="@container/textarea bg-background-subtle relative z-10 grid min-h-0 rounded-xl"><label class="sr-only" for="chat-main-textarea">Chat Input</label><textarea data-enhancing="false" id="chat-main-textarea" name="content" placeholder="Ask a follow-up…" spellcheck="false" class="resize-none overflow-auto data-[enhancing=true]:text-shimmer data-[enhancing=true]:animate-shimmer-text w-full flex-1 bg-transparent p-3 pb-1.5 text-sm outline-none ring-0 placeholder:text-gray-500" autocomplete="off" data-1p-ignore="true" data-dashlane-disabled-on-field="true" style="height: 42px; min-height: 42px; max-height: 384px;"></textarea><div class="p-3 flex items-center gap-1"><div class="flex items-end gap-0.5 sm:gap-1"><button class="focus-visible:ring-offset-background shrink-0 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:transparent focus-visible:transparent border-transparent bg-transparent !px-0 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-4 has-[&gt;kbd]:gap-3 has-[&gt;svg]:px-3 has-[&gt;kbd]:pr-[6px] flex h-7 justify-start rounded-md text-[12px] text-gray-500 hover:text-gray-900 sm:text-[13px]" type="button" id="radix-«rvm»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><div class="relative grid overflow-visible" style="transition-property: width, height; transition-duration: 0s; transition-timing-function: cubic-bezier(0.3, 0.1, 0.1, 0.95); transition-delay: 0ms; will-change: width, height; place-items: center start; place-content: center start; width: auto; height: auto;"><div class="grid-stack" style="will-change: opacity, transform; transform: none; opacity: 1;"><span>v0-1.5-md</span></div></div><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M12.0607 6.74999L11.5303 7.28032L8.7071 10.1035C8.31657 10.4941 7.68341 10.4941 7.29288 10.1035L4.46966 7.28032L3.93933 6.74999L4.99999 5.68933L5.53032 6.21966L7.99999 8.68933L10.4697 6.21966L11 5.68933L12.0607 6.74999Z" fill="currentColor"></path></svg></button></div><div class="ml-auto flex items-center gap-0.5 sm:gap-1"><div class="flex items-center gap-2" style="opacity: 1; will-change: opacity;"><span class="flex items-center justify-center" tabindex="-1" data-state="closed"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] group size-7 rounded-md data-[loading=true]:bg-gray-100" disabled="" data-loading="false" type="button"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.8281 1C12.8281 2.10747 11.7632 3.17235 10.6558 3.17235C11.7632 3.17235 12.8281 4.23724 12.8281 5.34471C12.8281 4.23724 13.893 3.17235 15.0005 3.17235C13.893 3.17235 12.8281 2.10747 12.8281 1Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M13 12C13 12.5098 12.5098 13 12 13C12.5098 13 13 13.4902 13 14C13 13.4902 13.4902 13 14 13C13.4902 13 13 12.5098 13 12Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M5.10285 3.89648C5.10285 5.98837 3.0914 7.99982 0.999512 7.99982C3.0914 7.99982 5.10285 10.0113 5.10285 12.1032C5.10285 10.0113 7.1143 7.99982 9.20619 7.99982C7.1143 7.99982 5.10285 5.98837 5.10285 3.89648Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg></button></span></div><span class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] focus:bg-muted hover:text-foreground ml-[-2px] h-7 w-7 rounded-md hover:bg-gray-100 focus-visible:bg-gray-100" type="button" id="radix-«rvs»" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg class="size-4" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M10.8591 1.70735C10.3257 1.70735 9.81417 1.91925 9.437 2.29643L3.19455 8.53886C2.56246 9.17095 2.20735 10.0282 2.20735 10.9222C2.20735 11.8161 2.56246 12.6734 3.19455 13.3055C3.82665 13.9376 4.68395 14.2927 5.57786 14.2927C6.47178 14.2927 7.32908 13.9376 7.96117 13.3055L14.2036 7.06304L14.7038 6.56287L15.7041 7.56321L15.204 8.06337L8.96151 14.3058C8.06411 15.2032 6.84698 15.7074 5.57786 15.7074C4.30875 15.7074 3.09162 15.2032 2.19422 14.3058C1.29682 13.4084 0.792664 12.1913 0.792664 10.9222C0.792664 9.65305 1.29682 8.43592 2.19422 7.53852L8.43666 1.29609C9.07914 0.653606 9.95054 0.292664 10.8591 0.292664C11.7678 0.292664 12.6392 0.653606 13.2816 1.29609C13.9241 1.93857 14.2851 2.80997 14.2851 3.71857C14.2851 4.62718 13.9241 5.49858 13.2816 6.14106L13.2814 6.14133L7.0324 12.3835C7.03231 12.3836 7.03222 12.3837 7.03213 12.3838C6.64459 12.7712 6.11905 12.9888 5.57107 12.9888C5.02297 12.9888 4.49731 12.7711 4.10974 12.3835C3.72217 11.9959 3.50444 11.4703 3.50444 10.9222C3.50444 10.3741 3.72217 9.8484 4.10974 9.46084L4.11004 9.46054L9.877 3.70039L10.3775 3.20051L11.3772 4.20144L10.8767 4.70131L5.11008 10.4612C5.11005 10.4612 5.11003 10.4612 5.11 10.4613C4.98779 10.5835 4.91913 10.7493 4.91913 10.9222C4.91913 11.0951 4.98782 11.2609 5.11008 11.3832C5.23234 11.5054 5.39817 11.5741 5.57107 11.5741C5.74398 11.5741 5.9098 11.5054 6.03206 11.3832L6.03233 11.3829L12.2813 5.14072C12.2814 5.14063 12.2815 5.14054 12.2816 5.14045C12.6586 4.7633 12.8704 4.25185 12.8704 3.71857C12.8704 3.18516 12.6585 2.6736 12.2813 2.29643C11.9041 1.91925 11.3926 1.70735 10.8591 1.70735Z" fill="currentColor"></path></svg></span><input class="sr-only" data-enable-grammarly="false" data-gramm="false" data-gramm_editor="false" multiple="" type="file"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 disabled:border-alpha-400 text-background aria-disabled:border-alpha-400 border-gray-900 bg-gray-900 hover:border-gray-700 hover:bg-gray-700 focus:border-gray-700 focus:bg-gray-700 focus-visible:border-gray-700 focus-visible:bg-gray-700 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] ml-1 size-7 rounded-md" type="submit" disabled="" data-testid="prompt-form-send-button"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.70711 1.39644C8.31659 1.00592 7.68342 1.00592 7.2929 1.39644L2.21968 6.46966L1.68935 6.99999L2.75001 8.06065L3.28034 7.53032L7.25001 3.56065V14.25V15H8.75001V14.25V3.56065L12.7197 7.53032L13.25 8.06065L14.3107 6.99999L13.7803 6.46966L8.70711 1.39644Z" fill="currentColor"></path></svg><span class="sr-only">Send Message</span></button></div></div></div></form></div><p class="py-2 text-center text-xs text-gray-500">v0 may make mistakes. Please use with discretion.</p></div></div></div></div></div><div data-testid="block-resize-handle" class="group z-20 w-0 !overflow-visible !outline-none !ring-0 sticky top-0 mt-10 mb-10 md:pl-1" role="separator" tabindex="0" data-panel-group-direction="horizontal" data-panel-group-id="block-panel-group" data-resize-handle="" data-resize-handle-state="inactive" data-panel-resize-handle-enabled="true" data-panel-resize-handle-id="«r121»" style="touch-action: none; user-select: none;" aria-controls="block-panel-left" aria-valuemax="100" aria-valuemin="0" aria-valuenow="32"><div class="absolute inset-0 h-full w-3 translate-x-[-50%] !outline-0 !ring-0"></div><div class="absolute inset-0 h-full w-0 translate-x-[-50%] !outline-0 !ring-0 transition-all duration-200 group-data-[resize-handle-active=keyboard]:w-[3px] group-data-[resize-handle-state=drag]:w-[3px] group-data-[resize-handle-state=hover]:w-[3px] group-data-[resize-handle-active=keyboard]:bg-gray-400 group-data-[resize-handle-state=drag]:bg-gray-400 group-data-[resize-handle-state=hover]:bg-gray-300 group-data-[resize-handle-active=keyboard]:outline-none"></div></div>
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          
          <div class="material-medium sticky top-0 h-full min-w-[420px] text-sm z-10" id="block-panel-right" data-panel="" data-panel-group-id="block-panel-group" data-panel-id="block-panel-right" data-panel-size="67.7" style="flex: 67.7 1 0px; overflow: clip;"><div class="border-alpha-200 absolute inset-y-0 h-full w-full right-0 border-l border-none !flex" style="will-change: auto; opacity: 1; width: 100%; transform: none; display: block;"><div class="flex-1 overflow-hidden"><div class="bg-background [&amp;_.loader-fade-top]:to-background [&amp;_.loader-fade-bot]:to-background [&amp;_.loader-fade-top]:via-background/90 flex size-full flex-col items-stretch" data-testid="desktop-block-panel"><div class="@container/block-header flex h-12 w-full shrink-0 items-center justify-between gap-2 px-2"><div class="flex min-w-0 flex-1 flex-row items-center gap-1.5"><div class="min-w-0 flex-1"><div class="@container/tabs flex-1"><div class="@[11rem]/tabs:hidden flex items-center gap-2"><div class="relative flex w-fit min-w-0 flex-1 items-center gap-2 overflow-x-auto"><button class="font-regular group h-7 max-w-56 select-none whitespace-nowrap rounded-md px-2 text-sm font-medium transition-all bg-alpha-200 text-gray-900" data-testid="tab-file-button" data-active-tab="true" data-state="closed"><div class="truncate"><div class="flex items-center gap-2"><svg class="group-disabled:hidden" data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 2.5H14.5V12.5C14.5 13.0523 14.0523 13.5 13.5 13.5H2.5C1.94772 13.5 1.5 13.0523 1.5 12.5V2.5ZM0 1H1.5H14.5H16V2.5V12.5C16 13.8807 14.8807 15 13.5 15H2.5C1.11929 15 0 13.8807 0 12.5V2.5V1ZM3.75 5.5C4.16421 5.5 4.5 5.16421 4.5 4.75C4.5 4.33579 4.16421 4 3.75 4C3.33579 4 3 4.33579 3 4.75C3 5.16421 3.33579 5.5 3.75 5.5ZM7 4.75C7 5.16421 6.66421 5.5 6.25 5.5C5.83579 5.5 5.5 5.16421 5.5 4.75C5.5 4.33579 5.83579 4 6.25 4C6.66421 4 7 4.33579 7 4.75ZM8.75 5.5C9.16421 5.5 9.5 5.16421 9.5 4.75C9.5 4.33579 9.16421 4 8.75 4C8.33579 4 8 4.33579 8 4.75C8 5.16421 8.33579 5.5 8.75 5.5Z" fill="currentColor"></path></svg><div class="hidden group-disabled:block"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M0.191137 2.06228L0.751694 2.56055L14.2517 14.5605L14.8122 15.0588L15.8088 13.9377L15.2482 13.4394L13.4399 11.832L16.3183 8.48938V7.51059L13.1149 3.79053C10.6442 0.921301 6.36413 0.684726 3.59378 3.07992L1.74824 1.43943L1.18768 0.941162L0.191137 2.06228ZM14.7602 7.99998L12.3187 10.8354L10.6699 9.36978C11.249 8.24171 11.0661 6.82347 10.1213 5.87865C9.08954 4.8469 7.49326 4.72376 6.32676 5.50923L4.72751 4.08767C6.88288 2.36327 10.1023 2.59076 11.9783 4.76931L14.7602 7.99998ZM7.52702 6.57613L9.46929 8.30259C9.56713 7.82531 9.43091 7.30959 9.06063 6.93931C8.64578 6.52446 8.0484 6.4034 7.52702 6.57613ZM-0.318359 7.51059L1.40386 5.5106L2.54051 6.48938L1.23971 7.99998L4.02168 11.2307C5.52853 12.9805 7.90301 13.4734 9.89972 12.7017L10.4405 14.1008C7.88008 15.0904 4.82516 14.4625 2.88503 12.2094L-0.318359 8.48938V7.51059Z" fill="currentColor"></path></svg></div></div></div></button><button class="font-regular group h-7 max-w-56 select-none whitespace-nowrap rounded-md px-2 text-sm font-medium transition-all hover:bg-alpha-200 bg-transparent text-gray-500" data-testid="tab-file-button" data-active-tab="false" data-state="closed"><div class="truncate"><div class="flex items-center gap-2"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M7.22763 14.1819L10.2276 2.18193L10.4095 1.45432L8.95432 1.09052L8.77242 1.81812L5.77242 13.8181L5.59051 14.5457L7.04573 14.9095L7.22763 14.1819ZM3.75002 12.0607L3.21969 11.5304L0.39647 8.70713C0.00594559 8.31661 0.00594559 7.68344 0.39647 7.29292L3.21969 4.46969L3.75002 3.93936L4.81068 5.00002L4.28035 5.53035L1.81068 8.00003L4.28035 10.4697L4.81068 11L3.75002 12.0607ZM12.25 12.0607L12.7804 11.5304L15.6036 8.70713C15.9941 8.31661 15.9941 7.68344 15.6036 7.29292L12.7804 4.46969L12.25 3.93936L11.1894 5.00002L11.7197 5.53035L14.1894 8.00003L11.7197 10.4697L11.1894 11L12.25 12.0607Z" fill="currentColor"></path></svg></div></div></button></div></div><div class="@[11rem]/tabs:flex hidden items-center gap-2"><div class="relative flex w-fit min-w-0 flex-1 items-center gap-2 overflow-x-auto"><button class="font-regular group h-7 max-w-56 select-none whitespace-nowrap rounded-md px-2 text-sm font-medium transition-all bg-alpha-200 text-gray-900" data-testid="tab-file-button" data-active-tab="true"><div class="truncate"><div class="flex items-center gap-2"><span>Preview</span></div></div></button><button class="font-regular group h-7 max-w-56 select-none whitespace-nowrap rounded-md px-2 text-sm font-medium transition-all hover:bg-alpha-200 bg-transparent text-gray-500" data-testid="tab-file-button" data-active-tab="false"><div class="truncate"><div class="flex items-center gap-2"><span>Code</span></div></div></button></div></div></div></div></div><div class="flex w-fit items-center justify-end gap-1"><div class="flex items-center gap-1.5 [&amp;_.show-lg]:hidden [&amp;_.hide-lg]:has-[.block-history]:@[28rem]/block-header:!hidden [&amp;_.show-lg]:has-[.block-history]:@[28rem]/block-header:flex [&amp;_.show-lg]:has-[.no-block-history]:@[21rem]/block-header:flex [&amp;_.hide-lg]:has-[.no-block-history]:@[21rem]/block-header:!hidden"><div class="flex items-center gap-3"><div class="flex items-center gap-1"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent text-gray-900 hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] size-7 rounded-md" id="block-more-button" type="button" aria-haspopup="menu" aria-expanded="false" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.75 1V1.75V8.68934L10.7197 6.71967L11.25 6.18934L12.3107 7.25L11.7803 7.78033L8.70711 10.8536C8.31658 11.2441 7.68342 11.2441 7.29289 10.8536L4.21967 7.78033L3.68934 7.25L4.75 6.18934L5.28033 6.71967L7.25 8.68934V1.75V1H8.75ZM13.5 9.25V13.5H2.5V9.25V8.5H1V9.25V14C1 14.5523 1.44771 15 2 15H14C14.5523 15 15 14.5523 15 14V9.25V8.5H13.5V9.25Z" fill="currentColor"></path></svg></button></div><div class="no-block-history hidden"></div></div></div></div></div><div class="h-full min-h-0 w-full min-w-0"><div class="relative flex size-full min-h-0 flex-1 flex-col"><div class="relative min-h-0 w-full flex-1 grow"><div class="relative size-full min-h-0 flex-1 border-alpha-200 border-t"><div class="size-full block"><div class="flex h-full w-full flex-col"><div class="w-full flex-1 overflow-auto"><div data-testid="fullscreen-overlay" class="h-full w-full"><div class="size-full"><div class="bg-background size-full !overflow-clip"><div class="flex h-full w-full flex-col" data-slot="browser"><div class="flex w-full shrink-0 items-center text-[13px] font-medium text-gray-500 h-9 border-alpha-200 border-b bg-muted gap-1 px-2" data-slot="block-tab-header"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-500" disabled=""><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M10.5 14.0607L9.96966 13.5303L5.14644 8.7071C4.75592 8.31658 4.75592 7.68341 5.14644 7.29289L9.96966 2.46966L10.5 1.93933L11.5607 2.99999L11.0303 3.53032L6.56065 7.99999L11.0303 12.4697L11.5607 13L10.5 14.0607Z" fill="currentColor"></path></svg></button><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-500" disabled=""><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.50001 1.93933L6.03034 2.46966L10.8536 7.29288C11.2441 7.68341 11.2441 8.31657 10.8536 8.7071L6.03034 13.5303L5.50001 14.0607L4.43935 13L4.96968 12.4697L9.43935 7.99999L4.96968 3.53032L4.43935 2.99999L5.50001 1.93933Z" fill="currentColor"></path></svg></button><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-500"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.00002 1.25C5.33749 1.25 3.02334 2.73677 1.84047 4.92183L1.48342 5.58138L2.80253 6.29548L3.15958 5.63592C4.09084 3.91566 5.90986 2.75 8.00002 2.75C10.4897 2.75 12.5941 4.40488 13.2713 6.67462H11.8243H11.0743V8.17462H11.8243H15.2489C15.6631 8.17462 15.9989 7.83883 15.9989 7.42462V4V3.25H14.4989V4V5.64468C13.4653 3.06882 10.9456 1.25 8.00002 1.25ZM1.50122 10.8555V12.5V13.25H0.0012207V12.5V9.07538C0.0012207 8.66117 0.337007 8.32538 0.751221 8.32538H4.17584H4.92584V9.82538H4.17584H2.72876C3.40596 12.0951 5.51032 13.75 8.00002 13.75C10.0799 13.75 11.8912 12.5958 12.8266 10.8895L13.1871 10.2318L14.5025 10.9529L14.142 11.6105C12.9539 13.7779 10.6494 15.25 8.00002 15.25C5.05453 15.25 2.53485 13.4313 1.50122 10.8555Z" fill="currentColor"></path></svg></button><div class="relative mx-1 flex-1"><input class="focus:border-alpha-200 h-6 w-full min-w-0 rounded-full border border-transparent bg-gray-200 px-2.5 text-gray-900 outline-none hover:bg-gray-300/50" spellcheck="false" type="text" value="/"></div><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-500 focus:bg-transparent" data-slot="button-select" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.5 2V0H7V2H5.5ZM0.96967 2.03033L2.46967 3.53033L3.53033 2.46967L2.03033 0.96967L0.96967 2.03033ZM4.24592 4.24592L4.79515 5.75631L7.79516 14.0063L8.46663 15.8529L9.19636 14.0285L10.2739 11.3346L13.4697 14.5303L14.5303 13.4697L11.3346 10.2739L14.0285 9.19636L15.8529 8.46663L14.0063 7.79516L5.75631 4.79516L4.24592 4.24592ZM11.6471 8.53337L10.1194 9.14447C9.6747 9.32235 9.32235 9.6747 9.14447 10.1194L8.53337 11.6471L6.75408 6.75408L11.6471 8.53337ZM0 7H2V5.5H0V7Z" fill="currentColor"></path></svg></button><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-500" data-slot="button-new-tab" data-state="closed"><svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><g id="Icon"><path fill="currentcolor" fill-rule="evenodd" clip-rule="evenodd" d="M13.7497 10.75L13.7497 11.5L13.7497 13.2494C13.7497 14.2159 12.9662 14.9994 11.9997 14.9994L2.75 14.9994C1.7835 14.9994 1 14.2159 1 13.2494L1 4C1 3.0335 1.7835 2.25 2.75 2.25L4.49966 2.25L5.24966 2.25L5.24966 3.75L4.49966 3.75L2.75 3.75C2.61193 3.75 2.5 3.86193 2.5 4L2.5 13.2494C2.5 13.3875 2.61193 13.4994 2.75 13.4994L11.9997 13.4994C12.1377 13.4994 12.2497 13.3875 12.2497 13.2494L12.2497 11.5L12.2497 10.75L13.7497 10.75Z"></path><path fill="none" stroke="currentcolor" d="M7 8V3C7 2.44772 7.44772 2 8 2H13C13.5523 2 14 2.44772 14 3V8C14 8.55228 13.5523 9 13 9H8C7.44772 9 7 8.55228 7 8Z" stroke-width="1.5"></path></g></svg></button><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-500" data-slot="button-fullscreen" data-testid="fullscreen-button" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M1 5.25V6H2.5V5.25V2.5H5.25H6V1H5.25H2C1.44772 1 1 1.44772 1 2V5.25ZM5.25 14.9994H6V13.4994H5.25H2.5V10.7494V9.99939H1V10.7494V13.9994C1 14.5517 1.44772 14.9994 2 14.9994H5.25ZM15 10V10.75V14C15 14.5523 14.5523 15 14 15H10.75H10V13.5H10.75H13.5V10.75V10H15ZM10.75 1H10V2.5H10.75H13.5V5.25V6H15V5.25V2C15 1.44772 14.5523 1 14 1H10.75Z" fill="currentColor"></path></svg></button></div><div class="relative flex w-full flex-1 shrink-0 flex-col" data-slot="browser-content"><div class="flex-1 shrink-0" data-slot="browser-content"><iframe allow="fullscreen; camera; microphone; gyroscope; accelerometer; geolocation; clipboard-write; autoplay" title="v0 block" class="h-full w-full select-none" data-origin="https://kzmgysa7pulcq7rvydti.lite.vusercontent.net" data-v0="true" id="v0-preview-b_8ArNj8C1n5v" loading="eager" sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-popups-to-escape-sandbox allow-pointer-lock allow-popups allow-modals allow-orientation-lock allow-presentation" src="https://kzmgysa7pulcq7rvydti.lite.vusercontent.net/?__v0_token=eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2R0NNIn0..K7xLmNnFXbEzaN3b.5GIehWYVHkPZl4oydAl8BQ9p2vWHVW8ye2TWvUWLRPoo9TJbt9ETIrqvQ3qwiE0dFdQ03rYbNz3my_BgHUytRGKY-B5TkcGiRblSbZOZ8pG5AG6g4wPCAH3tlPSPIhTSaBM-WSaC7o1vZFzZswdV0icAAQ_kV2_vN6ePlZmOVmVtr3Wa-DeTWKIihV7jlv0dEtOtFCt7xBthvRZhg-bUg9LgD9zNuLJENfS24j5BJ5FVqltFXxYvHG4MUc7RrTrJxXyJHdV1tF3B-XQFziIzcVrvYmM07Wb8OGEc9SJq32BGNhB29SdK3O8z74VnS7wPQ2yaNEr_W8rZHbKXX5-LsmuCUAZRGiylP9nWcuZqxhp50sGkrD5ouSnXKLVACTrnkACwrK0OUmek7yYwdMDR0w2dOzfU8yROdpHAVObh9-8COlSMxTXvzbhMPCtieHcE4OJwBFa36-Go-dQbRNQQvE86PfTdi4pysy_-hcY2nX55ibcrZ1kTLT4ZgQPmh3hr4kmhOTbGxNqOxlcpBdQaFuy4Xm2J6zJzC0vxiTMr3Zwu0eYupZ--Lz8FTLmfaa6nuM7QirFSwDYZAyPbrav3t7emDcG4Qmncr7hVyBkBG-gA_S7aVmsuvtxq2KVmQsl1L0iGV9acoZbJKXF1Xp94wviul7hv-5lXxccbWwGQBx1wm0y3gtyIuMdyyRf_9wGnY90I4NlijtrBSqlGxClXTeIoZFkLdrhI5Wpe2Zx-tO9nET2HdKW0BWRyYSLLBPQ7zKmS2NxnW-aiGf0DmJF8Vx-vwEgBCFlpSxOY0eBHr8o_l0_dMTltLcPc4gPFmfeMMvQ.qOyyi1RYOeNbK5trGrMjvQ" fetchpriority="high"></iframe></div></div></div></div></div></div></div></div></div><div class="size-full invisible h-0 overflow-hidden"><div class="h-screen w-screen" id="file-tree-panel-group" data-panel-group="" data-panel-group-direction="horizontal" data-panel-group-id="file-tree-panel-group" style="display: flex; flex-direction: row; height: 100%; overflow: hidden; width: 100%;"><div class="" data-panel="" data-panel-group-id="file-tree-panel-group" data-panel-id="«r12c»" data-panel-size="0.0" style="flex: 0 1 0px; overflow: hidden;"></div><div class="h-full min-w-[200px]" id="file-tree-panel-right" data-panel="" data-panel-group-id="file-tree-panel-group" data-panel-id="file-tree-panel-right" data-panel-size="100.0" style="flex: 100 1 0px; overflow: hidden;"><div class="flex h-full w-full flex-col"><div class="flex w-full shrink-0 items-center pl-3 pr-2 text-[13px] font-medium text-gray-500 h-[calc(2.25rem-1px)] justify-between gap-2" data-slot="block-tab-header"><div class="flex min-w-0 items-center gap-1 overflow-x-auto"><div class="whitespace-nowrap font-medium [&amp;:nth-last-child(2)]:text-gray-900">app</div><div class="last:hidden"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.74999 3.93933L7.28032 4.46966L10.1035 7.29288C10.4941 7.68341 10.4941 8.31657 10.1035 8.7071L7.28032 11.5303L6.74999 12.0607L5.68933 11L6.21966 10.4697L8.68933 7.99999L6.21966 5.53032L5.68933 4.99999L6.74999 3.93933Z" fill="currentColor"></path></svg></div><div class="whitespace-nowrap font-medium [&amp;:nth-last-child(2)]:text-gray-900">page.tsx</div><div class="last:hidden"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.74999 3.93933L7.28032 4.46966L10.1035 7.29288C10.4941 7.68341 10.4941 8.31657 10.1035 8.7071L7.28032 11.5303L6.74999 12.0607L5.68933 11L6.21966 10.4697L8.68933 7.99999L6.21966 5.53032L5.68933 4.99999L6.74999 3.93933Z" fill="currentColor"></path></svg></div></div><div class="flex items-center gap-1"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-500" aria-label="Copy" data-state="closed"><span aria-hidden="true"><span class="grid [&amp;&gt;*]:[grid-area:1/1] "><span style="opacity: 1; will-change: opacity;"><svg class="copy-icon overflow-visible" fill="currentColor" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><style>.copy-icon {
            * {
              transition: transform 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95), d 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95);
            }
          }
          button:has(.copy-icon):hover, button:has(.copy-icon):focus-visible {
            .left {
              d: path("M 2.75 0.5 C 1.7835 0.5 1 1.2835 1 2.25 V 9.75 C 1 10.7165 1.7835 11.5 2.75 11.5 H 3.75 H 6.5 V 10 H 3.75 H 2.75 C 2.6119 10 2.5 9.8881 2.5 9.75 V 2.25 C 2.5 2.1119 2.6119 2 2.75 2 H 8.25 C 8.3881 2 8.5 2.1119 8.5 2.25 V 5 H 10 V 2.25 C 10 1.2835 9.2165 0.5 8.25 0.5 H 2.75 Z");
              transform: translate(-1px, -1px);
            }
            .right {
              transform: translate(1px, 1px);
            }
          }</style><path class="left" clip-rule="evenodd" d="M2.75 0.5C1.7835 0.5 1 1.2835 1 2.25V9.75C1 10.7165 1.7835 11.5 2.75 11.5H3.75H4.5V10H3.75H2.75C2.61193 10 2.5 9.88807 2.5 9.75V2.25C2.5 2.11193 2.61193 2 2.75 2H8.25C8.38807 2 8.5 2.11193 8.5 2.25V3H10V2.25C10 1.2835 9.2165 0.5 8.25 0.5H2.75Z" fill="currentColor" fill-rule="evenodd"></path><path class="right" clip-rule="evenodd" d="M7.75 4.5C6.7835 4.5 6 5.2835 6 6.25V13.75C6 14.7165 6.7835 15.5 7.75 15.5H13.25C14.2165 15.5 15 14.7165 15 13.75V6.25C15 5.2835 14.2165 4.5 13.25 4.5H7.75ZM7.5 6.25C7.5 6.11193 7.61193 6 7.75 6H13.25C13.3881 6 13.5 6.11193 13.5 6.25V13.75C13.5 13.8881 13.3881 14 13.25 14H7.75C7.61193 14 7.5 13.8881 7.5 13.75V6.25Z" fill="currentColor" fill-rule="evenodd"></path></svg></span></span></span></button><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 size-6 rounded-md text-gray-500" aria-label="Download" data-state="closed"><span aria-hidden="true"><svg class="download-icon overflow-visible" fill="none" height="16" viewBox="0 0 16 16" width="16" xmlns="http://www.w3.org/2000/svg"><style>.download-icon {
            cursor: pointer;
            transform-origin: center;
        }
        .download-icon .arrow-part {
            transition: transform 0.35s cubic-bezier(0.35, 0.2, 0.14, 0.95);
             transform-origin: center;
        }
        button:has(.download-icon):hover .download-icon .arrow-part, button:has(.download-icon):focus-visible .download-icon .arrow-part {
          transform: translateY(-1.5px);
        }
        </style><g class="arrow-part"><path clip-rule="evenodd" d="M8.75 1V1.75V8.68934L10.7197 6.71967L11.25 6.18934L12.3107 7.25L11.7803 7.78033L8.70711 10.8536C8.31658 11.2441 7.68342 11.2441 7.29289 10.8536L4.21967 7.78033L3.68934 7.25L4.75 6.18934L5.28033 6.71967L7.25 8.68934V1.75V1H8.75Z" fill="currentColor" fill-rule="evenodd"></path></g><g class="rectangle-part"><path clip-rule="evenodd" d="M13.5 9.25V13.5H2.5V9.25V8.5H1V9.25V14C1 14.5523 1.44771 15 2 15H14C14.5523 15 15 14.5523 15 14V9.25V8.5H13.5V9.25Z" fill="currentColor" fill-rule="evenodd"></path></g></svg></span></button></div></div><div class="w-full flex-1 overflow-auto"><div class="codeblock @container/codeblock bg-muted flex size-full flex-col not-prose flex-1 grow" data-seg="root"><div class="relative flex flex-1 flex-col overflow-hidden font-sans px-0"><div class="h-full w-full"><div class="inline-edit-viewzone" style="overflow: hidden; width: 100%;"></div><div class="z-50 py-1.5 pl-0.5 [&amp;_*]:!box-border hidden"><form class="bg-background-subtle @[29rem]/codeblock:w-96 border-alpha-400 relative  flex h-auto w-64 flex-col rounded-lg shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_8px_-8px_rgba(0,0,0,0.04)] ring-2 ring-gray-100 transition-shadow"><textarea placeholder="Enter edit instructions... (⇅ for prompt history)" class="resize-none overflow-auto inline-edit-input w-full bg-transparent p-2.5 pb-0.5 text-sm outline-none ring-0 placeholder:text-gray-500 focus:!outline-none" autocomplete="off" data-1p-ignore="true" data-dashlane-disabled-on-field="true" style="min-height: 36px; max-height: 108px; height: 36px;"></textarea><div class="flex w-full justify-between gap-1 p-1.5"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 has-[&gt;kbd]:gap-3 has-[&gt;svg]:px-3 has-[&gt;kbd]:pr-[6px] h-7 rounded-md px-1.5 text-xs text-gray-500">Esc to close</button><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 disabled:border-alpha-400 text-background aria-disabled:border-alpha-400 border-gray-900 bg-gray-900 hover:border-gray-700 hover:bg-gray-700 focus:border-gray-700 focus:bg-gray-700 focus-visible:border-gray-700 focus-visible:bg-gray-700 h-8 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;kbd]:pr-[6px] ml-1 !size-7 rounded-md !px-0 has-[&gt;svg]:px-0" disabled="" type="submit"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.70711 1.39644C8.31659 1.00592 7.68342 1.00592 7.2929 1.39644L2.21968 6.46966L1.68935 6.99999L2.75001 8.06065L3.28034 7.53032L7.25001 3.56065V14.25V15H8.75001V14.25V3.56065L12.7197 7.53032L13.25 8.06065L14.3107 6.99999L13.7803 6.46966L8.70711 1.39644Z" fill="currentColor"></path></svg><span class="sr-only">Send Message</span></button></div></form></div><div class="size-full" data-readonly="false" data-keybinding-context="5" data-mode-id="tsx" style="--vscode-editorCodeLens-lineHeight: 15px; --vscode-editorCodeLens-fontSize: 11px; --vscode-editorCodeLens-fontFeatureSettings: &quot;liga&quot; off, &quot;calt&quot; off;"><div class="monaco-editor no-user-select standalone  showUnused showDeprecated vs-dark" role="code" data-uri="inmemory://model/5" style="width: 637px; height: 5px;"><div data-mprt="3" class="overflow-guard" style="width: 637px; height: 5px;"><textarea data-mprt="7" class="inputarea monaco-mouse-cursor-text" wrap="on" autocorrect="off" autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Editor content" aria-required="false" tabindex="0" role="textbox" aria-roledescription="editor" aria-multiline="true" aria-autocomplete="both" style="tab-size: 31.2031px; font-family: var(--font-geist-mono), ui-sans-serif, system-ui, sans-serif, &quot;Apple Color Emoji&quot;, &quot;Segoe UI Emoji&quot;, &quot;Segoe UI Symbol&quot;, &quot;Noto Color Emoji&quot;, Consolas, 'Courier New', monospace; font-weight: normal; font-size: 13px; font-feature-settings: &quot;liga&quot; 0, &quot;calt&quot; 0; font-variation-settings: normal; line-height: 18px; letter-spacing: 0px; top: 0px; left: 0px; width: 554px; height: 1px;"></textarea><div style="position: absolute; top: 0px; left: 0px; width: 554px; height: 1px;" class="monaco-editor-background textAreaCover margin"></div><div class="margin" role="presentation" aria-hidden="true" style="position: absolute; transform: translate3d(0px, 0px, 0px); contain: strict; top: 0px; height: 172px; width: 67px;"><div class="glyph-margin" style="left: 0px; width: 18px; height: 172px;"></div><div class="margin-view-zones" role="presentation" aria-hidden="true" style="position: absolute;"></div><div class="margin-view-overlays" role="presentation" aria-hidden="true" style="position: absolute; font-family: var(--font-geist-mono), ui-sans-serif, system-ui, sans-serif, &quot;Apple Color Emoji&quot;, &quot;Segoe UI Emoji&quot;, &quot;Segoe UI Symbol&quot;, &quot;Noto Color Emoji&quot;, Consolas, 'Courier New', monospace; font-weight: normal; font-size: 13px; font-feature-settings: &quot;liga&quot; 0, &quot;calt&quot; 0; font-variation-settings: normal; line-height: 18px; letter-spacing: 0px; width: 67px; height: 172px;"><div style="top:10px;height:18px;"><div class="current-line" style="width:67px"></div><div class="cldr codicon codicon-folding-expanded" title="Click to collapse the range." style="left:41px;width:26px;"></div><div class="line-numbers active-line-number" style="left:18px;width:23px;">1</div></div></div><div class="glyph-margin-widgets" style="position: absolute; top: 0px;"></div></div><div class="monaco-scrollable-element editor-scrollable vs-dark" role="presentation" data-mprt="6" style="position: absolute; overflow: hidden; left: 67px; width: 570px; height: 5px;"><div class="lines-content monaco-editor-background" style="position: absolute; overflow: hidden; width: 1.67772e+07px; height: 1.67772e+07px; transform: translate3d(0px, 0px, 0px); contain: strict; top: 0px; left: 0px;"><div class="view-overlays" role="presentation" aria-hidden="true" style="position: absolute; font-family: var(--font-geist-mono), ui-sans-serif, system-ui, sans-serif, &quot;Apple Color Emoji&quot;, &quot;Segoe UI Emoji&quot;, &quot;Segoe UI Symbol&quot;, &quot;Noto Color Emoji&quot;, Consolas, 'Courier New', monospace; font-weight: normal; font-size: 13px; font-feature-settings: &quot;liga&quot; 0, &quot;calt&quot; 0; font-variation-settings: normal; line-height: 18px; letter-spacing: 0px; height: 0px; width: 570px;"><div style="top:10px;height:18px;"></div></div><div role="presentation" aria-hidden="true" class="view-rulers"></div><div class="view-zones" role="presentation" aria-hidden="true" style="position: absolute;"></div><div class="view-lines monaco-mouse-cursor-text" role="presentation" aria-hidden="true" data-mprt="8" style="position: absolute; font-family: var(--font-geist-mono), ui-sans-serif, system-ui, sans-serif, &quot;Apple Color Emoji&quot;, &quot;Segoe UI Emoji&quot;, &quot;Segoe UI Symbol&quot;, &quot;Noto Color Emoji&quot;, Consolas, 'Courier New', monospace; font-weight: normal; font-size: 13px; font-feature-settings: &quot;liga&quot; 0, &quot;calt&quot; 0; font-variation-settings: normal; line-height: 18px; letter-spacing: 0px; width: 570px; height: 172px;"><div style="top:10px;height:18px;" class="view-line"><span><span class="mtk5">export</span><span class="mtk1">&nbsp;</span><span class="mtk5">default</span><span class="mtk1">&nbsp;</span><span class="mtk5">function</span><span class="mtk1">&nbsp;</span><span class="mtk9">Home</span><span class="mtk1">()&nbsp;{</span></span></div></div><div data-mprt="1" class="contentWidgets" style="position: absolute; top: 0px;"></div><div role="presentation" aria-hidden="true" class="cursors-layer cursor-line-style cursor-solid cursor-smooth-caret-animation"><div class="cursor  monaco-mouse-cursor-text " style="height: 18px; top: 10px; left: 0px; font-family: var(--font-geist-mono), ui-sans-serif, system-ui, sans-serif, &quot;Apple Color Emoji&quot;, &quot;Segoe UI Emoji&quot;, &quot;Segoe UI Symbol&quot;, &quot;Noto Color Emoji&quot;, Consolas, 'Courier New', monospace; font-weight: normal; font-size: 13px; font-feature-settings: &quot;liga&quot; 0, &quot;calt&quot; 0; font-variation-settings: normal; line-height: 18px; letter-spacing: 0px; display: block; visibility: hidden; padding-left: 0px; width: 2px;"></div></div></div><div role="presentation" aria-hidden="true" class="invisible scrollbar horizontal" style="position: absolute; width: 556px; height: 12px; left: 0px; bottom: 0px;"><div class="slider" style="position: absolute; top: 0px; left: 0px; height: 12px; transform: translate3d(0px, 0px, 0px); contain: strict; width: 556px;"></div></div><canvas class="decorationsOverviewRuler" aria-hidden="true" width="14" height="5" style="position: absolute; transform: translate3d(0px, 0px, 0px); contain: strict; top: 0px; right: 0px; width: 14px; height: 5px; display: block;"></canvas><div role="presentation" aria-hidden="true" class="invisible scrollbar vertical fade" style="position: absolute; width: 14px; height: 5px; right: 0px; top: 0px;"><div class="slider" style="position: absolute; top: 0px; left: 0px; width: 14px; transform: translate3d(0px, 0px, 0px); contain: strict; height: 20px;"></div></div></div><div role="presentation" aria-hidden="true" style="width: 637px;"></div><div data-mprt="4" class="overlayWidgets" style="width: 637px;"></div><div data-mprt="9" class="minimap slider-mouseover" role="presentation" aria-hidden="true" style="position: absolute; left: 0px; width: 0px; height: 5px;"><div class="minimap-shadow-hidden" style="height: 5px;"></div><canvas width="0" height="5" style="position: absolute; left: 0px; width: 0px; height: 5px;"></canvas><canvas class="minimap-decorations-layer" width="0" height="5" style="position: absolute; left: 0px; width: 0px; height: 5px;"></canvas><div class="minimap-slider" style="position: absolute; transform: translate3d(0px, 0px, 0px); contain: strict; width: 0px;"><div class="minimap-slider-horizontal" style="position: absolute; width: 0px; height: 0px;"></div></div></div><div role="presentation" aria-hidden="true" class="blockDecorations-container"></div></div><div data-mprt="2" class="overflowingContentWidgets"></div><div data-mprt="5" class="overflowingOverlayWidgets"></div></div></div></div></div></div></div></div></div><button class="focus:border-alpha-400 focus-visible:border-alpha-400 disabled:border-alpha-300 border-alpha-400 hover:border-alpha-400 focus-visible:ring-offset-background aria-disabled:border-alpha-300 inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:bg-gray-100 aria-disabled:text-gray-400 aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 bg-background-subtle text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus-visible:bg-gray-100 px-3 text-sm has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-2 has-[&gt;kbd]:pr-[6px] rounded-lg absolute bottom-2 left-2 z-20 size-7 transition-all" data-state="closed"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.3333 8H2" stroke="currentcolor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M7.33325 12L11.3333 8L7.33325 4" stroke="currentcolor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M14 3.33203V12.6654" stroke="currentcolor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg></button></div></div></div></div><div class="fixed inset-0 z-50 pointer-events-none"></div><div aria-hidden="false" class="relative z-20" style="height: 0%; width: 100%; min-height: 36px; opacity: 1; max-height: 82.9181%; will-change: opacity;"><div class="group absolute z-10 focus:outline-none inset-x-0 h-3 cursor-row-resize -top-1.5" aria-orientation="horizontal" role="separator" tabindex="0"><div class="absolute inset-0 transition-all duration-200 group-hover:bg-gray-300 group-focus:bg-gray-400 my-auto group-hover:h-[3px] group-focus:h-[3px] h-0"></div></div><div class="absolute inset-0"><div class="bg-muted group/log-panel-header relative flex size-full flex-col border-t"><div class="flex h-9 w-full shrink-0 cursor-pointer items-center justify-between hover:text-gray-900"><div class="flex items-center gap-1.5 px-3 text-sm text-gray-500 transition-all group-hover/log-panel-header:text-gray-900"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 2.5H14.5V12.5C14.5 13.0523 14.0523 13.5 13.5 13.5H2.5C1.94772 13.5 1.5 13.0523 1.5 12.5V2.5ZM0 1H1.5H14.5H16V2.5V12.5C16 13.8807 14.8807 15 13.5 15H2.5C1.11929 15 0 13.8807 0 12.5V2.5V1ZM4 11.1339L4.44194 10.6919L6.51516 8.61872C6.85687 8.27701 6.85687 7.72299 6.51517 7.38128L4.44194 5.30806L4 4.86612L3.11612 5.75L3.55806 6.19194L5.36612 8L3.55806 9.80806L3.11612 10.25L4 11.1339ZM8 9.75494H8.6225H11.75H12.3725V10.9999H11.75H8.6225H8V9.75494Z" fill="currentColor"></path></svg><span>Console</span></div><div class="flex gap-0.5 pr-2"><button class="focus-visible:ring-offset-background inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-[background,border-color,color,transform,opacity,box-shadow] focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0 has-[:focus-visible]:ring-2 aria-disabled:cursor-not-allowed aria-disabled:ring-0 [&amp;&gt;svg]:pointer-events-none [&amp;&gt;svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400 aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-gray-400 h-6 px-2 text-xs has-[&gt;kbd]:gap-2 has-[&gt;svg]:px-1 has-[&gt;kbd]:pr-1 rounded-lg text-gray-500" data-state="closed"><svg data-testid="geist-icon" height="16" stroke-linejoin="round" viewBox="0 0 16 16" width="16" style="color: currentcolor;"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.7071 3.14644C8.31657 2.75591 7.68341 2.75592 7.29288 3.14644L3.46966 6.96966L2.93933 7.49999L3.99999 8.56065L4.53032 8.03032L7.99999 4.56065L11.4697 8.03032L12 8.56065L13.0607 7.49999L12.5303 6.96966L8.7071 3.14644ZM8.7071 8.14644C8.31657 7.75592 7.68341 7.75592 7.29288 8.14644L3.46966 11.9697L2.93933 12.5L3.99999 13.5607L4.53032 13.0303L7.99999 9.56065L11.4697 13.0303L12 13.5607L13.0607 12.5L12.5303 11.9697L8.7071 8.14644Z" fill="currentColor"></path></svg></button></div></div><div class="flex size-full flex-col items-stretch overflow-hidden bg-transparent"><div class="relative size-full" style="contain: strict;"><div class="h-full w-full overflow-y-auto" style="overflow-anchor: none;"><div class="mx-auto w-full"><div class="flex h-full items-center justify-center p-8"><div class="text-center text-sm text-gray-500">No logs available to display</div></div></div></div></div></div></div></div></div></div></div></div></div></div></div></div></div><!--/$--><!--/$--></div><!--$--><!--/$--><!--$--><!--/$--></div><!--$--><!--/$--><!--$--><!--/$--><!--$--><!--/$-->
       </div></div></body></html>
'''
html sytle:-
'''
    border-width: 0;
    border-style: solid;
    border-color: hsl(var(--alpha-400));
    --tw-border-spacing-x: 0;
    --tw-border-spacing-y: 0;
    --tw-translate-x: 0;
    --tw-translate-y: 0;
    --tw-rotate: 0;
    --tw-skew-x: 0;
    --tw-skew-y: 0;
    --tw-scale-x: 1;
    --tw-scale-y: 1;
    --tw-pan-x: ;
    --tw-pan-y: ;
    --tw-pinch-zoom: ;
    --tw-scroll-snap-strictness: proximity;
    --tw-gradient-from-position: ;
    --tw-gradient-via-position: ;
    --tw-gradient-to-position: ;
    --tw-ordinal: ;
    --tw-slashed-zero: ;
    --tw-numeric-figure: ;
    --tw-numeric-spacing: ;
    --tw-numeric-fraction: ;
    --tw-ring-inset: ;
    --tw-ring-offset-width: 0px;
    --tw-ring-offset-color: #fff;
    --tw-ring-color: rgb(59 130 246/0.5);
    --tw-ring-offset-shadow: 0 0 #0000;
    --tw-ring-shadow: 0 0 #0000;
    --tw-shadow: 0 0 #0000;
    --tw-shadow-colored: 0 0 #0000;
    --tw-blur: ;
    --tw-brightness: ;
    --tw-contrast: ;
    --tw-grayscale: ;
    --tw-hue-rotate: ;
    --tw-invert: ;
    --tw-saturate: ;
    --tw-sepia: ;
    --tw-drop-shadow: ;
    --tw-backdrop-blur: ;
    --tw-backdrop-brightness: ;
    --tw-backdrop-contrast: ;
    --tw-backdrop-grayscale: ;
    --tw-backdrop-hue-rotate: ;
    --tw-backdrop-invert: ;
    --tw-backdrop-opacity: ;
    --tw-backdrop-saturate: ;
    --tw-backdrop-sepia: ;
    --tw-contain-size: ;
    --tw-contain-layout: ;
    --tw-contain-paint: ;
    --tw-contain-style: ;
    scrollbar-width: thin;
    scrollbar-color: hsl(var(--gray-300)) transparent;
    box-sizing: border-box;
    line-height: 1.5;
    tab-size: 4;
    font-variation-settings: normal;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    font-feature-settings: "rlig" 1,"calt" 0;
    font-synthesis: initial;
    font-synthesis-weight: none;
    --banner-height: 0px;
    --vh100-offset: calc(var(--header-height) + var(--banner-height));
    font-family: var(--font-sans,var(--font-sans-fallback));
    text-rendering: optimizeLegibility;
    background-color: var(--geist-background);
    color: var(--ds-gray-1000);
    scroll-padding-top: var(--header-height);
    text-size-adjust: 100%;
    -webkit-font-smoothing: antialiased;
    --scale-factor: 0.7;
    --bg-color: #fcfafb;
    --accent-color: #f42c54;
    --text-accent: #c4064e;
    --border-color: #c9c8cf;
    --bdr-clr: #ffffff;
    -webkit-locale: "en";
    --radius: 0.5rem;
    --background: 240 3% 6%;
    --muted: 0 0% 4%;
    --background-subtle: 240 3% 8%;
    --foreground: 0 0% 98%;
    --muted-foreground: 240 5% 64.9%;
    --card: 240 10% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 240 10% 3.9%;
    --popover-foreground: 0 0% 98%;
    --border: 240 3.7% 15.9%;
    --input: 240 3.7% 15.9%;
    --primary: 0 0% 98%;
    --primary-foreground: 240 5.9% 10%;
    --secondary: 240 3.7% 15.9%;
    --secondary-foreground: 0 0% 98%;
    --accent: 240 3.7% 15.9%;
    --accent-foreground: ;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 85.7% 97.3%;
    --warning: 35,100%,52%;
    --warning-foreground: 0 0% 9%;
    --ring: 240 3.7% 15.9%;
    --chart-1: 220 70% 50%;
    --chart-2: 160 60% 45%;
    --chart-3: 30 80% 55%;
    --chart-4: 280 65% 60%;
    --chart-5: 340 75% 55%;
    --sidebar-background: 240 5.9% 10%;
    --sidebar-foreground: 240 4.8% 95.9%;
    --sidebar-primary: 224.3 76.3% 48%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 240 3.7% 15.9%;
    --sidebar-accent-foreground: 240 4.8% 95.9%;
    --sidebar-border: 240 3.7% 15.9%;
    --sidebar-ring: 240 4.9% 83.9%;
    --quaint-background: 214 56% 20%;
    --quaint-background-subtle: 0,0%,100%,0.6;
    --quaint-foreground-subtle: 46 79% 87%;
    --starter-deepinfra: 234 35% 21%;
    --starter-fal: 190 29% 19%;
    --starter-groq: 7 20% 16%;
    --starter-neon: 182 41% 13%;
    --starter-supabase: 153 24% 18%;
    --starter-upstash: 161 26% 19%;
    --white: 0 0% 0%;
    --black: 0 0% 100%;
    --gray-100: 240 4.62% 12.75%;
    --gray-150: 240 4.62% 12.75%;
    --gray-200: 230 7.14% 16.47%;
    --gray-300: 240 5.2% 33.92%;
    --gray-400: 240 3.83% 46.08%;
    --gray-500: 240 5.03% 64.9%;
    --gray-600: 240 4.88% 83.92%;
    --gray-700: 0 0% 89.8%;
    --gray-800: 0 0% 98.04%;
    --gray-900: 0 0% 100%;
    --alpha-white-400: 0,0%,0%,0.12;
    --alpha-200: 0,0%,100%,0.08;
    --alpha-300: 0,0%,100%,0.1;
    --alpha-400: 0,0%,100%,0.12;
    --alpha-600: 0,0%,100%,0.18;
    --teal-100: 178.6 84.31% 10%;
    --teal-600: 173.41 80.39% 40%;
    --teal-700: 172.46 66.01% 50.39%;
    --teal-900: 168.39 83.78% 78.24%;
    --blue-100: 226.23 57.01% 20.98%;
    --blue-200: 229 70% 39%;
    --blue-600: 217.22 91.22% 59.8%;
    --blue-700: 213.12 93.9% 67.84%;
    --blue-800: 212 96% 78%;
    --blue-900: 213.33 96.92% 87.25%;
    --red-50: 3 71% 12%;
    --red-100: 0 75% 15%;
    --red-200: 0 63% 31%;
    --red-500: 0 72% 51%;
    --red-600: 0 84% 60%;
    --red-700: 0 91% 71%;
    --red-900: 0 96% 89%;
    --green-100: 144.88 80.39% 10%;
    --green-200: 143.81 61.17% 20.2%;
    --green-600: 142.09 70.56% 45.29%;
    --green-700: 141.89 69.16% 58.04%;
    --green-900: 141 78.95% 85.1%;
    --purple-100: 273.55 86.92% 20.98%;
    --purple-600: 270.74 91.01% 65.1%;
    --purple-700: 270 95.24% 75.29%;
    --purple-900: 268.57 100% 91.76%;
    --amber-50: 20.77 86.67% 11.76%;
    --amber-100: 20.91 91.67% 14.12%;
    --amber-200: 21.71 77.78% 26.47%;
    --amber-600: 37.69 92.13% 50.2%;
    --amber-700: 43.26 96.41% 56.27%;
    --amber-900: 48 96.64% 76.67%;
    --pink-700: 328.62 85.53% 70.2%;
    --sh-class: #00a7fd;
    --sh-identifier: #ffffff;
    --sh-sign: #9b9b9b;
    --sh-string: #00e7c1;
    --sh-keyword: #ff0078;
    --sh-comment: #a19595;
    --sh-jsxliterals: #ffff72;
    --caveats-toggle-false: #fff;
    --caveats-toggle-true: var(--ds-blue-700);
    font-size: 16px;
    --geist-space: 4px;
    --geist-space-2x: 8px;
    --geist-space-3x: 12px;
    --geist-space-4x: 16px;
    --geist-space-6x: 24px;
    --geist-space-8x: 32px;
    --geist-space-10x: 40px;
    --geist-space-16x: 64px;
    --geist-space-24x: 96px;
    --geist-space-32x: 128px;
    --geist-space-48x: 192px;
    --geist-space-64x: 256px;
    --geist-space-small: 32px;
    --geist-space-medium: 40px;
    --geist-space-large: 48px;
    --geist-space-gap: 24px;
    --geist-space-gap-half: 12px;
    --geist-space-gap-quarter: var(--geist-space-2x);
    --geist-gap: var(--geist-space-gap);
    --geist-gap-half: var(--geist-space-gap-half);
    --geist-gap-quarter: var(--geist-space-gap-quarter);
    --geist-gap-double: var(--geist-space-large);
    --geist-gap-section: var(--geist-space-small);
    --geist-space-negative: -4px;
    --geist-space-2x-negative: -8px;
    --geist-space-4x-negative: -16px;
    --geist-space-8x-negative: -32px;
    --geist-space-16x-negative: -64px;
    --geist-space-24x-negative: -96px;
    --geist-space-32x-negative: -128px;
    --geist-space-48x-negative: -192px;
    --geist-space-64x-negative: -256px;
    --geist-space-small-negative: -32px;
    --geist-space-medium-negative: -40px;
    --geist-space-large-negative: -48px;
    --geist-space-gap-negative: -24px;
    --geist-space-gap-half-negative: -12px;
    --geist-space-gap-quarter-negative: var(--geist-space-2x-negative);
    --geist-gap-negative: var(--geist-space-gap-negative);
    --geist-gap-half-negative: var(--geist-space-gap-half-negative);
    --geist-gap-quarter-negative: var(--geist-space-gap-quarter-negative);
    --geist-gap-double-negative: var(--geist-space-large-negative);
    --geist-page-margin: var(--geist-space-gap);
    --geist-page-width: 1200px;
    --geist-page-width-with-margin: calc(var(--geist-page-width) + calc(2 * var(--geist-page-margin)));
    --ds-page-width: 1400px;
    --ds-page-width-with-margin: calc(var(--ds-page-width) + calc(2 * var(--geist-page-margin)));
    --geist-radius: 5px;
    --geist-marketing-radius: 8px;
    --font-sans-fallback: "Inter",-apple-system,BlinkMacSystemFont,"Segoe UI","Roboto","Oxygen","Ubuntu","Cantarell","Fira Sans","Droid Sans","Helvetica Neue",sans-serif;
    --font-mono-fallback: "Roboto Mono",Menlo,Monaco,Lucida Console,Liberation Mono,DejaVu Sans Mono,Bitstream Vera Sans Mono,Courier New,monospace;
    --font-space-grotesk: Space Grotesk,var(--font-sans);
    --header-height: 64px;
    --header-zindex: 75;
    --header-sub-menu-height: 46px;
    --geist-form-large-font: 1rem;
    --geist-form-large-line-height: 1.5rem;
    --geist-form-large-height: var(--geist-space-large);
    --geist-form-small-font: 0.875rem;
    --geist-form-small-line-height: 0.875rem;
    --geist-form-small-height: var(--geist-space-small);
    --geist-form-font: 0.875rem;
    --geist-form-line-height: 1.25rem;
    --geist-form-height: var(--geist-space-medium);
    --ds-overlay-backdrop-color: var(--ds-background-200);
    --ds-overlay-backdrop-opacity: 0.8;
    --ds-motion-timing-swift: cubic-bezier(0.175,0.885,0.32,1.1);
    --ds-motion-overlay-scale: 0.96;
    --ds-motion-overlay-timing: var(--ds-motion-timing-swift);
    --ds-motion-overlay-duration: 300ms;
    --ds-motion-popover-timing: var(--ds-motion-timing-swift);
    --ds-motion-popover-duration: 200ms;
    --geist-success-lighter: #d3e5ff;
    --geist-success-light: #3291ff;
    --geist-success: #0070f3;
    --geist-success-dark: #0761d1;
    --geist-error-lighter: #f7d4d6;
    --geist-warning-lighter: #ffefcf;
    --geist-warning-light: #f7b955;
    --geist-warning: #f5a623;
    --geist-warning-dark: #ab570a;
    --geist-violet-lighter: #d8ccf1;
    --geist-violet-light: #8a63d2;
    --geist-violet: #7928ca;
    --geist-violet-dark: #4c2889;
    --geist-console-text-color-purple: #7928ca;
    --geist-cyan-lighter: #aaffec;
    --geist-cyan-light: #79ffe1;
    --geist-cyan: #50e3c2;
    --geist-cyan-dark: #29bc9b;
    --geist-highlight-purple: #f81ce5;
    --geist-highlight-magenta: #eb367f;
    --geist-highlight-pink: #ff0080;
    --geist-highlight-yellow: #fff500;
    --geist-selection: var(--ds-blue-800);
    --geist-selection-text-color: #fff;
    --wv-green: #0cce6b;
    --wv-orange: #ffa400;
    --wv-red: #ff4e42;
    --develop-start-gradient: #007cf0;
    --develop-end-gradient: #00dfd8;
    --develop-line-end: #019ae9;
    --develop-text: #0a72ef;
    --preview-start-gradient: #7928ca;
    --preview-end-gradient: #ff0080;
    --preview-line-end: #9a1fb8;
    --preview-text: #de1d8d;
    --ship-start-gradient: #ff4d4d;
    --ship-end-gradient: #f9cb28;
    --ship-line-end: #f9cb28;
    --ship-text: #ff5b4f;
    --geist-foreground: #fff;
    --geist-background: #000;
    --accents-8: #fafafa;
    --accents-7: #eaeaea;
    --accents-6: #999999;
    --accents-5: #888888;
    --accents-4: #666666;
    --accents-3: #444444;
    --accents-2: #333333;
    --accents-1: #111111;
    --geist-secondary-lighter: var(--accents-2);
    --geist-secondary-light: var(--accents-3);
    --geist-secondary: var(--accents-5);
    --geist-secondary-dark: var(--accents-7);
    --geist-link-color: var(--ds-blue-900);
    --geist-marketing-gray: var(--accents-1);
    --geist-code: var(--geist-foreground);
    --geist-error-light: #ff3333;
    --geist-error: #ff0000;
    --geist-error-dark: #e60000;
    --geist-text-gradient: linear-gradient(180deg,#ffffff,rgba(255,255,255,0.75));
    --dropdown-box-shadow: 0 0 0 1px var(--accents-2);
    --dropdown-triangle-stroke: #333;
    --scroller-start: rgba(0,0,0,1);
    --scroller-end: rgba(0,0,0,0);
    --header-border-bottom: 0 1px 0 0 rgba(255,255,255,0.1);
    --header-import-flow-background: rgba(17,17,17,0.8);
    --shadow-smallest: 0 0 0 1px var(--accents-2);
    --shadow-extra-small: 0 0 0 1px var(--accents-2);
    --shadow-small: 0 0 0 1px var(--accents-2);
    --shadow-medium: 0 0 0 1px var(--accents-2);
    --shadow-large: 0 0 0 1px var(--accents-2);
    --shadow-sticky: 0 0 0 1px var(--accents-2);
    --shadow-hover: 0 0 0 1px var(--geist-foreground);
    --geist-violet-background: #291d3a;
    --geist-violet-background-secondary: #211830;
    --geist-violet-background-tertiary: #211830;
    --geist-background-rgb: 0,0,0;
    --geist-foreground-rgb: 255,255,255;
    --geist-console-header: #0f0310;
    --geist-console-purple: #8a63d2;
    --geist-console-text-color-default: var(--geist-foreground);
    --geist-console-text-color-blue: #3291ff;
    --geist-console-text-color-pink: #eb367f;
    --next-icon-border: #fff;
    --ds-shadow-border: 0 0 0 1px rgba(255,255,255,0.145);
    --ds-shadow-small: 0px 1px 2px rgba(0,0,0,0.16);
    --ds-shadow-border-small: var(--ds-shadow-border),0px 1px 2px rgba(0,0,0,0.16);
    --ds-shadow-medium: 0px 2px 2px rgba(0,0,0,0.32),0px 8px 8px -8px rgba(0,0,0,0.16);
    --ds-shadow-border-medium: var(--ds-shadow-border),0px 2px 2px rgba(0,0,0,0.32),0px 8px 8px -8px rgba(0,0,0,0.16);
    --ds-shadow-large: 0px 2px 2px rgba(0,0,0,0.04),0px 8px 16px -4px rgba(0,0,0,0.04);
    --ds-shadow-border-large: var(--ds-shadow-border),0px 2px 2px rgba(0,0,0,0.04),0px 8px 16px -4px rgba(0,0,0,0.04);
    --ds-shadow-tooltip: var(--ds-shadow-border),0px 1px 1px rgba(0,0,0,0.02),0px 4px 8px rgba(0,0,0,0.04);
    --ds-shadow-menu: var(--ds-shadow-border),0px 1px 1px rgba(0,0,0,0.02),0px 4px 8px -4px rgba(0,0,0,0.04),0px 16px 24px -8px rgba(0,0,0,0.06);
    --ds-shadow-modal: var(--ds-shadow-border),0px 1px 1px rgba(0,0,0,0.02),0px 8px 16px -4px rgba(0,0,0,0.04),0px 24px 32px -8px rgba(0,0,0,0.06);
    --ds-shadow-fullscreen: var(--ds-shadow-border),0px 1px 1px rgba(0,0,0,0.02),0px 8px 16px -4px rgba(0,0,0,0.04),0px 24px 32px -8px rgba(0,0,0,0.06);
    --ds-focus-ring: 0 0 0 2px var(--ds-background-100),0 0 0 4px var(--ds-focus-color);
    --ds-contrast-fg: #ffffff;
    --vaul-overlay-background: 255,255,255;
    --vaul-overlay-background-start: rgba(0,0,0,0);
    --vaul-overlay-background-end: rgba(0,0,0,0.4);
    --ds-gray-100: hsla(var(--ds-gray-100-value),1);
    --ds-gray-200: hsla(var(--ds-gray-200-value),1);
    --ds-gray-300: hsla(var(--ds-gray-300-value),1);
    --ds-gray-400: hsla(var(--ds-gray-400-value),1);
    --ds-gray-500: hsla(var(--ds-gray-500-value),1);
    --ds-gray-600: hsla(var(--ds-gray-600-value),1);
    --ds-gray-700: hsla(var(--ds-gray-700-value),1);
    --ds-gray-800: hsla(var(--ds-gray-800-value),1);
    --ds-gray-900: hsla(var(--ds-gray-900-value),1);
    --ds-gray-1000: hsla(var(--ds-gray-1000-value),1);
    --ds-blue-100: hsla(var(--ds-blue-100-value),1);
    --ds-blue-200: hsla(var(--ds-blue-200-value),1);
    --ds-blue-300: hsla(var(--ds-blue-300-value),1);
    --ds-blue-400: hsla(var(--ds-blue-400-value),1);
    --ds-blue-500: hsla(var(--ds-blue-500-value),1);
    --ds-blue-600: hsla(var(--ds-blue-600-value),1);
    --ds-blue-700: hsla(var(--ds-blue-700-value),1);
    --ds-blue-800: hsla(var(--ds-blue-800-value),1);
    --ds-blue-900: hsla(var(--ds-blue-900-value),1);
    --ds-blue-1000: hsla(var(--ds-blue-1000-value),1);
    --ds-amber-100: hsla(var(--ds-amber-100-value),1);
    --ds-amber-200: hsla(var(--ds-amber-200-value),1);
    --ds-amber-300: hsla(var(--ds-amber-300-value),1);
    --ds-amber-400: hsla(var(--ds-amber-400-value),1);
    --ds-amber-500: hsla(var(--ds-amber-500-value),1);
    --ds-amber-600: hsla(var(--ds-amber-600-value),1);
    --ds-amber-700: hsla(var(--ds-amber-700-value),1);
    --ds-amber-800: hsla(var(--ds-amber-800-value),1);
    --ds-amber-900: hsla(var(--ds-amber-900-value),1);
    --ds-amber-1000: hsla(var(--ds-amber-1000-value),1);
    --ds-red-100: hsla(var(--ds-red-100-value),1);
    --ds-red-200: hsla(var(--ds-red-200-value),1);
    --ds-red-300: hsla(var(--ds-red-300-value),1);
    --ds-red-400: hsla(var(--ds-red-400-value),1);
    --ds-red-500: hsla(var(--ds-red-500-value),1);
    --ds-red-600: hsla(var(--ds-red-600-value),1);
    --ds-red-700: hsla(var(--ds-red-700-value),1);
    --ds-red-800: hsla(var(--ds-red-800-value),1);
    --ds-red-900: hsla(var(--ds-red-900-value),1);
    --ds-red-1000: hsla(var(--ds-red-1000-value),1);
    --ds-green-100: hsla(var(--ds-green-100-value),1);
    --ds-green-200: hsla(var(--ds-green-200-value),1);
    --ds-green-300: hsla(var(--ds-green-300-value),1);
    --ds-green-400: hsla(var(--ds-green-400-value),1);
    --ds-green-500: hsla(var(--ds-green-500-value),1);
    --ds-green-600: hsla(var(--ds-green-600-value),1);
    --ds-green-700: hsla(var(--ds-green-700-value),1);
    --ds-green-800: hsla(var(--ds-green-800-value),1);
    --ds-green-900: hsla(var(--ds-green-900-value),1);
    --ds-green-1000: hsla(var(--ds-green-1000-value),1);
    --ds-teal-100: hsla(var(--ds-teal-100-value),1);
    --ds-teal-200: hsla(var(--ds-teal-200-value),1);
    --ds-teal-300: hsla(var(--ds-teal-300-value),1);
    --ds-teal-400: hsla(var(--ds-teal-400-value),1);
    --ds-teal-500: hsla(var(--ds-teal-500-value),1);
    --ds-teal-600: hsla(var(--ds-teal-600-value),1);
    --ds-teal-700: hsla(var(--ds-teal-700-value),1);
    --ds-teal-800: hsla(var(--ds-teal-800-value),1);
    --ds-teal-900: hsla(var(--ds-teal-900-value),1);
    --ds-teal-1000: hsla(var(--ds-teal-1000-value),1);
    --ds-purple-100: hsla(var(--ds-purple-100-value),1);
    --ds-purple-200: hsla(var(--ds-purple-200-value),1);
    --ds-purple-300: hsla(var(--ds-purple-300-value),1);
    --ds-purple-400: hsla(var(--ds-purple-400-value),1);
    --ds-purple-500: hsla(var(--ds-purple-500-value),1);
    --ds-purple-600: hsla(var(--ds-purple-600-value),1);
    --ds-purple-700: hsla(var(--ds-purple-700-value),1);
    --ds-purple-800: hsla(var(--ds-purple-800-value),1);
    --ds-purple-900: hsla(var(--ds-purple-900-value),1);
    --ds-purple-1000: hsla(var(--ds-purple-1000-value),1);
    --ds-pink-100: hsla(var(--ds-pink-100-value),1);
    --ds-pink-200: hsla(var(--ds-pink-200-value),1);
    --ds-pink-300: hsla(var(--ds-pink-300-value),1);
    --ds-pink-400: hsla(var(--ds-pink-400-value),1);
    --ds-pink-500: hsla(var(--ds-pink-500-value),1);
    --ds-pink-600: hsla(var(--ds-pink-600-value),1);
    --ds-pink-700: hsla(var(--ds-pink-700-value),1);
    --ds-pink-800: hsla(var(--ds-pink-800-value),1);
    --ds-pink-900: hsla(var(--ds-pink-900-value),1);
    --ds-pink-1000: hsla(var(--ds-pink-1000-value),1);
    --ds-background-100: hsla(var(--ds-background-100-value),1);
    --ds-background-200: hsla(var(--ds-background-200-value),1);
    --ds-gray-100-value: 0,0%,10%;
    --ds-gray-200-value: 0,0%,12%;
    --ds-gray-300-value: 0,0%,16%;
    --ds-gray-400-value: 0,0%,18%;
    --ds-gray-500-value: 0,0%,27%;
    --ds-gray-600-value: 0,0%,53%;
    --ds-gray-700-value: 0,0%,56%;
    --ds-gray-800-value: 0,0%,49%;
    --ds-gray-900-value: 0,0%,63%;
    --ds-gray-1000-value: 0,0%,93%;
    --ds-blue-100-value: 216,50%,12%;
    --ds-blue-200-value: 214,59%,15%;
    --ds-blue-300-value: 213,71%,20%;
    --ds-blue-400-value: 212,78%,23%;
    --ds-blue-500-value: 211,86%,27%;
    --ds-blue-600-value: 206,100%,50%;
    --ds-blue-700-value: 212,100%,48%;
    --ds-blue-800-value: 212,100%,41%;
    --ds-blue-900-value: 210,100%,66%;
    --ds-blue-1000-value: 206,100%,96%;
    --ds-red-100-value: 357,37%,12%;
    --ds-red-200-value: 357,46%,16%;
    --ds-red-300-value: 356,54%,22%;
    --ds-red-400-value: 357,55%,26%;
    --ds-red-500-value: 357,60%,32%;
    --ds-red-600-value: 358,75%,59%;
    --ds-red-700-value: 358,75%,59%;
    --ds-red-800-value: 358,69%,52%;
    --ds-red-900-value: 358,100%,69%;
    --ds-red-1000-value: 353,90%,96%;
    --ds-amber-100-value: 35,100%,8%;
    --ds-amber-200-value: 32,100%,10%;
    --ds-amber-300-value: 33,100%,15%;
    --ds-amber-400-value: 35,100%,17%;
    --ds-amber-500-value: 35,91%,22%;
    --ds-amber-600-value: 39,85%,49%;
    --ds-amber-700-value: 39,100%,57%;
    --ds-amber-800-value: 35,100%,52%;
    --ds-amber-900-value: 39,90%,50%;
    --ds-amber-1000-value: 40,94%,93%;
    --ds-green-100-value: 136,50%,9%;
    --ds-green-200-value: 137,50%,12%;
    --ds-green-300-value: 136,50%,14%;
    --ds-green-400-value: 135,70%,16%;
    --ds-green-500-value: 135,70%,23%;
    --ds-green-600-value: 135,70%,34%;
    --ds-green-700-value: 131,41%,46%;
    --ds-green-800-value: 132,43%,39%;
    --ds-green-900-value: 131,43%,57%;
    --ds-green-1000-value: 136,73%,94%;
    --ds-teal-100-value: 169,78%,7%;
    --ds-teal-200-value: 170,74%,9%;
    --ds-teal-300-value: 171,75%,13%;
    --ds-teal-400-value: 171,85%,13%;
    --ds-teal-500-value: 172,85%,20%;
    --ds-teal-600-value: 172,85%,32%;
    --ds-teal-700-value: 173,80%,36%;
    --ds-teal-800-value: 173,83%,30%;
    --ds-teal-900-value: 174,90%,41%;
    --ds-teal-1000-value: 166,71%,93%;
    --ds-purple-100-value: 283,30%,12%;
    --ds-purple-200-value: 281,38%,16%;
    --ds-purple-300-value: 279,44%,23%;
    --ds-purple-400-value: 277,46%,28%;
    --ds-purple-500-value: 274,49%,35%;
    --ds-purple-600-value: 272,51%,54%;
    --ds-purple-700-value: 272,51%,54%;
    --ds-purple-800-value: 272,47%,45%;
    --ds-purple-900-value: 275,80%,71%;
    --ds-purple-1000-value: 281,73%,96%;
    --ds-pink-100-value: 335,32%,12%;
    --ds-pink-200-value: 335,43%,16%;
    --ds-pink-300-value: 335,47%,21%;
    --ds-pink-400-value: 335,51%,22%;
    --ds-pink-500-value: 335,57%,27%;
    --ds-pink-600-value: 336,75%,40%;
    --ds-pink-700-value: 336,80%,58%;
    --ds-pink-800-value: 336,74%,51%;
    --ds-pink-900-value: 341,90%,67%;
    --ds-pink-1000-value: 333,90%,96%;
    --ds-gray-alpha-100: rgba(255,255,255,0.06);
    --ds-gray-alpha-200: hsla(0,0%,100%,0.09);
    --ds-gray-alpha-300: hsla(0,0%,100%,0.13);
    --ds-gray-alpha-400: hsla(0,0%,100%,0.14);
    --ds-gray-alpha-500: hsla(0,0%,100%,0.24);
    --ds-gray-alpha-600: hsla(0,0%,100%,0.51);
    --ds-gray-alpha-700: hsla(0,0%,100%,0.54);
    --ds-gray-alpha-800: hsla(0,0%,100%,0.47);
    --ds-gray-alpha-900: hsla(0,0%,100%,0.61);
    --ds-gray-alpha-1000: hsla(0,0%,100%,0.92);
    --ds-background-100-value: 0,0%,4%;
    --ds-background-200-value: 0,0%,0%;
    --ds-focus-border: 0 0 0 1px var(--ds-gray-alpha-600),0px 0px 0px 4px rgba(255,255,255,0.24);
    --ds-focus-color: var(--ds-blue-900);
    --ds-shadow-border-inset: inset 0 0 0 1px rgba(255,255,255,0.1);
    --vscode-sash-size: 4px;
    --vscode-sash-hover-size: 4px;
    --vscode-icon-add-content: '\ea60';
    --vscode-icon-add-font-family: 'codicon';
    --vscode-icon-plus-content: '\ea60';
    --vscode-icon-plus-font-family: 'codicon';
    --vscode-icon-gist-new-content: '\ea60';
    --vscode-icon-gist-new-font-family: 'codicon';
    --vscode-icon-repo-create-content: '\ea60';
    --vscode-icon-repo-create-font-family: 'codicon';
    --vscode-icon-lightbulb-content: '\ea61';
    --vscode-icon-lightbulb-font-family: 'codicon';
    --vscode-icon-light-bulb-content: '\ea61';
    --vscode-icon-light-bulb-font-family: 'codicon';
    --vscode-icon-repo-content: '\ea62';
    --vscode-icon-repo-font-family: 'codicon';
    --vscode-icon-repo-delete-content: '\ea62';
    --vscode-icon-repo-delete-font-family: 'codicon';
    --vscode-icon-gist-fork-content: '\ea63';
    --vscode-icon-gist-fork-font-family: 'codicon';
    --vscode-icon-repo-forked-content: '\ea63';
    --vscode-icon-repo-forked-font-family: 'codicon';
    --vscode-icon-git-pull-request-content: '\ea64';
    --vscode-icon-git-pull-request-font-family: 'codicon';
    --vscode-icon-git-pull-request-abandoned-content: '\ea64';
    --vscode-icon-git-pull-request-abandoned-font-family: 'codicon';
    --vscode-icon-record-keys-content: '\ea65';
    --vscode-icon-record-keys-font-family: 'codicon';
    --vscode-icon-keyboard-content: '\ea65';
    --vscode-icon-keyboard-font-family: 'codicon';
    --vscode-icon-tag-content: '\ea66';
    --vscode-icon-tag-font-family: 'codicon';
    --vscode-icon-git-pull-request-label-content: '\ea66';
    --vscode-icon-git-pull-request-label-font-family: 'codicon';
    --vscode-icon-tag-add-content: '\ea66';
    --vscode-icon-tag-add-font-family: 'codicon';
    --vscode-icon-tag-remove-content: '\ea66';
    --vscode-icon-tag-remove-font-family: 'codicon';
    --vscode-icon-person-content: '\ea67';
    --vscode-icon-person-font-family: 'codicon';
    --vscode-icon-person-follow-content: '\ea67';
    --vscode-icon-person-follow-font-family: 'codicon';
    --vscode-icon-person-outline-content: '\ea67';
    --vscode-icon-person-outline-font-family: 'codicon';
    --vscode-icon-person-filled-content: '\ea67';
    --vscode-icon-person-filled-font-family: 'codicon';
    --vscode-icon-git-branch-content: '\ea68';
    --vscode-icon-git-branch-font-family: 'codicon';
    --vscode-icon-git-branch-create-content: '\ea68';
    --vscode-icon-git-branch-create-font-family: 'codicon';
    --vscode-icon-git-branch-delete-content: '\ea68';
    --vscode-icon-git-branch-delete-font-family: 'codicon';
    --vscode-icon-source-control-content: '\ea68';
    --vscode-icon-source-control-font-family: 'codicon';
    --vscode-icon-mirror-content: '\ea69';
    --vscode-icon-mirror-font-family: 'codicon';
    --vscode-icon-mirror-public-content: '\ea69';
    --vscode-icon-mirror-public-font-family: 'codicon';
    --vscode-icon-star-content: '\ea6a';
    --vscode-icon-star-font-family: 'codicon';
    --vscode-icon-star-add-content: '\ea6a';
    --vscode-icon-star-add-font-family: 'codicon';
    --vscode-icon-star-delete-content: '\ea6a';
    --vscode-icon-star-delete-font-family: 'codicon';
    --vscode-icon-star-empty-content: '\ea6a';
    --vscode-icon-star-empty-font-family: 'codicon';
    --vscode-icon-comment-content: '\ea6b';
    --vscode-icon-comment-font-family: 'codicon';
    --vscode-icon-comment-add-content: '\ea6b';
    --vscode-icon-comment-add-font-family: 'codicon';
    --vscode-icon-alert-content: '\ea6c';
    --vscode-icon-alert-font-family: 'codicon';
    --vscode-icon-warning-content: '\ea6c';
    --vscode-icon-warning-font-family: 'codicon';
    --vscode-icon-search-content: '\ea6d';
    --vscode-icon-search-font-family: 'codicon';
    --vscode-icon-search-save-content: '\ea6d';
    --vscode-icon-search-save-font-family: 'codicon';
    --vscode-icon-log-out-content: '\ea6e';
    --vscode-icon-log-out-font-family: 'codicon';
    --vscode-icon-sign-out-content: '\ea6e';
    --vscode-icon-sign-out-font-family: 'codicon';
    --vscode-icon-log-in-content: '\ea6f';
    --vscode-icon-log-in-font-family: 'codicon';
    --vscode-icon-sign-in-content: '\ea6f';
    --vscode-icon-sign-in-font-family: 'codicon';
    --vscode-icon-eye-content: '\ea70';
    --vscode-icon-eye-font-family: 'codicon';
    --vscode-icon-eye-unwatch-content: '\ea70';
    --vscode-icon-eye-unwatch-font-family: 'codicon';
    --vscode-icon-eye-watch-content: '\ea70';
    --vscode-icon-eye-watch-font-family: 'codicon';
    --vscode-icon-circle-filled-content: '\ea71';
    --vscode-icon-circle-filled-font-family: 'codicon';
    --vscode-icon-primitive-dot-content: '\ea71';
    --vscode-icon-primitive-dot-font-family: 'codicon';
    --vscode-icon-close-dirty-content: '\ea71';
    --vscode-icon-close-dirty-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-content: '\ea71';
    --vscode-icon-debug-breakpoint-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-disabled-content: '\ea71';
    --vscode-icon-debug-breakpoint-disabled-font-family: 'codicon';
    --vscode-icon-debug-hint-content: '\ea71';
    --vscode-icon-debug-hint-font-family: 'codicon';
    --vscode-icon-terminal-decoration-success-content: '\ea71';
    --vscode-icon-terminal-decoration-success-font-family: 'codicon';
    --vscode-icon-primitive-square-content: '\ea72';
    --vscode-icon-primitive-square-font-family: 'codicon';
    --vscode-icon-edit-content: '\ea73';
    --vscode-icon-edit-font-family: 'codicon';
    --vscode-icon-pencil-content: '\ea73';
    --vscode-icon-pencil-font-family: 'codicon';
    --vscode-icon-info-content: '\ea74';
    --vscode-icon-info-font-family: 'codicon';
    --vscode-icon-issue-opened-content: '\ea74';
    --vscode-icon-issue-opened-font-family: 'codicon';
    --vscode-icon-gist-private-content: '\ea75';
    --vscode-icon-gist-private-font-family: 'codicon';
    --vscode-icon-git-fork-private-content: '\ea75';
    --vscode-icon-git-fork-private-font-family: 'codicon';
    --vscode-icon-lock-content: '\ea75';
    --vscode-icon-lock-font-family: 'codicon';
    --vscode-icon-mirror-private-content: '\ea75';
    --vscode-icon-mirror-private-font-family: 'codicon';
    --vscode-icon-close-content: '\ea76';
    --vscode-icon-close-font-family: 'codicon';
    --vscode-icon-remove-close-content: '\ea76';
    --vscode-icon-remove-close-font-family: 'codicon';
    --vscode-icon-x-content: '\ea76';
    --vscode-icon-x-font-family: 'codicon';
    --vscode-icon-repo-sync-content: '\ea77';
    --vscode-icon-repo-sync-font-family: 'codicon';
    --vscode-icon-sync-content: '\ea77';
    --vscode-icon-sync-font-family: 'codicon';
    --vscode-icon-clone-content: '\ea78';
    --vscode-icon-clone-font-family: 'codicon';
    --vscode-icon-desktop-download-content: '\ea78';
    --vscode-icon-desktop-download-font-family: 'codicon';
    --vscode-icon-beaker-content: '\ea79';
    --vscode-icon-beaker-font-family: 'codicon';
    --vscode-icon-microscope-content: '\ea79';
    --vscode-icon-microscope-font-family: 'codicon';
    --vscode-icon-vm-content: '\ea7a';
    --vscode-icon-vm-font-family: 'codicon';
    --vscode-icon-device-desktop-content: '\ea7a';
    --vscode-icon-device-desktop-font-family: 'codicon';
    --vscode-icon-file-content: '\ea7b';
    --vscode-icon-file-font-family: 'codicon';
    --vscode-icon-file-text-content: '\ea7b';
    --vscode-icon-file-text-font-family: 'codicon';
    --vscode-icon-more-content: '\ea7c';
    --vscode-icon-more-font-family: 'codicon';
    --vscode-icon-ellipsis-content: '\ea7c';
    --vscode-icon-ellipsis-font-family: 'codicon';
    --vscode-icon-kebab-horizontal-content: '\ea7c';
    --vscode-icon-kebab-horizontal-font-family: 'codicon';
    --vscode-icon-mail-reply-content: '\ea7d';
    --vscode-icon-mail-reply-font-family: 'codicon';
    --vscode-icon-reply-content: '\ea7d';
    --vscode-icon-reply-font-family: 'codicon';
    --vscode-icon-organization-content: '\ea7e';
    --vscode-icon-organization-font-family: 'codicon';
    --vscode-icon-organization-filled-content: '\ea7e';
    --vscode-icon-organization-filled-font-family: 'codicon';
    --vscode-icon-organization-outline-content: '\ea7e';
    --vscode-icon-organization-outline-font-family: 'codicon';
    --vscode-icon-new-file-content: '\ea7f';
    --vscode-icon-new-file-font-family: 'codicon';
    --vscode-icon-file-add-content: '\ea7f';
    --vscode-icon-file-add-font-family: 'codicon';
    --vscode-icon-new-folder-content: '\ea80';
    --vscode-icon-new-folder-font-family: 'codicon';
    --vscode-icon-file-directory-create-content: '\ea80';
    --vscode-icon-file-directory-create-font-family: 'codicon';
    --vscode-icon-trash-content: '\ea81';
    --vscode-icon-trash-font-family: 'codicon';
    --vscode-icon-trashcan-content: '\ea81';
    --vscode-icon-trashcan-font-family: 'codicon';
    --vscode-icon-history-content: '\ea82';
    --vscode-icon-history-font-family: 'codicon';
    --vscode-icon-clock-content: '\ea82';
    --vscode-icon-clock-font-family: 'codicon';
    --vscode-icon-folder-content: '\ea83';
    --vscode-icon-folder-font-family: 'codicon';
    --vscode-icon-file-directory-content: '\ea83';
    --vscode-icon-file-directory-font-family: 'codicon';
    --vscode-icon-symbol-folder-content: '\ea83';
    --vscode-icon-symbol-folder-font-family: 'codicon';
    --vscode-icon-logo-github-content: '\ea84';
    --vscode-icon-logo-github-font-family: 'codicon';
    --vscode-icon-mark-github-content: '\ea84';
    --vscode-icon-mark-github-font-family: 'codicon';
    --vscode-icon-github-content: '\ea84';
    --vscode-icon-github-font-family: 'codicon';
    --vscode-icon-terminal-content: '\ea85';
    --vscode-icon-terminal-font-family: 'codicon';
    --vscode-icon-console-content: '\ea85';
    --vscode-icon-console-font-family: 'codicon';
    --vscode-icon-repl-content: '\ea85';
    --vscode-icon-repl-font-family: 'codicon';
    --vscode-icon-zap-content: '\ea86';
    --vscode-icon-zap-font-family: 'codicon';
    --vscode-icon-symbol-event-content: '\ea86';
    --vscode-icon-symbol-event-font-family: 'codicon';
    --vscode-icon-error-content: '\ea87';
    --vscode-icon-error-font-family: 'codicon';
    --vscode-icon-stop-content: '\ea87';
    --vscode-icon-stop-font-family: 'codicon';
    --vscode-icon-variable-content: '\ea88';
    --vscode-icon-variable-font-family: 'codicon';
    --vscode-icon-symbol-variable-content: '\ea88';
    --vscode-icon-symbol-variable-font-family: 'codicon';
    --vscode-icon-array-content: '\ea8a';
    --vscode-icon-array-font-family: 'codicon';
    --vscode-icon-symbol-array-content: '\ea8a';
    --vscode-icon-symbol-array-font-family: 'codicon';
    --vscode-icon-symbol-module-content: '\ea8b';
    --vscode-icon-symbol-module-font-family: 'codicon';
    --vscode-icon-symbol-package-content: '\ea8b';
    --vscode-icon-symbol-package-font-family: 'codicon';
    --vscode-icon-symbol-namespace-content: '\ea8b';
    --vscode-icon-symbol-namespace-font-family: 'codicon';
    --vscode-icon-symbol-object-content: '\ea8b';
    --vscode-icon-symbol-object-font-family: 'codicon';
    --vscode-icon-symbol-method-content: '\ea8c';
    --vscode-icon-symbol-method-font-family: 'codicon';
    --vscode-icon-symbol-function-content: '\ea8c';
    --vscode-icon-symbol-function-font-family: 'codicon';
    --vscode-icon-symbol-constructor-content: '\ea8c';
    --vscode-icon-symbol-constructor-font-family: 'codicon';
    --vscode-icon-symbol-boolean-content: '\ea8f';
    --vscode-icon-symbol-boolean-font-family: 'codicon';
    --vscode-icon-symbol-null-content: '\ea8f';
    --vscode-icon-symbol-null-font-family: 'codicon';
    --vscode-icon-symbol-numeric-content: '\ea90';
    --vscode-icon-symbol-numeric-font-family: 'codicon';
    --vscode-icon-symbol-number-content: '\ea90';
    --vscode-icon-symbol-number-font-family: 'codicon';
    --vscode-icon-symbol-structure-content: '\ea91';
    --vscode-icon-symbol-structure-font-family: 'codicon';
    --vscode-icon-symbol-struct-content: '\ea91';
    --vscode-icon-symbol-struct-font-family: 'codicon';
    --vscode-icon-symbol-parameter-content: '\ea92';
    --vscode-icon-symbol-parameter-font-family: 'codicon';
    --vscode-icon-symbol-type-parameter-content: '\ea92';
    --vscode-icon-symbol-type-parameter-font-family: 'codicon';
    --vscode-icon-symbol-key-content: '\ea93';
    --vscode-icon-symbol-key-font-family: 'codicon';
    --vscode-icon-symbol-text-content: '\ea93';
    --vscode-icon-symbol-text-font-family: 'codicon';
    --vscode-icon-symbol-reference-content: '\ea94';
    --vscode-icon-symbol-reference-font-family: 'codicon';
    --vscode-icon-go-to-file-content: '\ea94';
    --vscode-icon-go-to-file-font-family: 'codicon';
    --vscode-icon-symbol-enum-content: '\ea95';
    --vscode-icon-symbol-enum-font-family: 'codicon';
    --vscode-icon-symbol-value-content: '\ea95';
    --vscode-icon-symbol-value-font-family: 'codicon';
    --vscode-icon-symbol-ruler-content: '\ea96';
    --vscode-icon-symbol-ruler-font-family: 'codicon';
    --vscode-icon-symbol-unit-content: '\ea96';
    --vscode-icon-symbol-unit-font-family: 'codicon';
    --vscode-icon-activate-breakpoints-content: '\ea97';
    --vscode-icon-activate-breakpoints-font-family: 'codicon';
    --vscode-icon-archive-content: '\ea98';
    --vscode-icon-archive-font-family: 'codicon';
    --vscode-icon-arrow-both-content: '\ea99';
    --vscode-icon-arrow-both-font-family: 'codicon';
    --vscode-icon-arrow-down-content: '\ea9a';
    --vscode-icon-arrow-down-font-family: 'codicon';
    --vscode-icon-arrow-left-content: '\ea9b';
    --vscode-icon-arrow-left-font-family: 'codicon';
    --vscode-icon-arrow-right-content: '\ea9c';
    --vscode-icon-arrow-right-font-family: 'codicon';
    --vscode-icon-arrow-small-down-content: '\ea9d';
    --vscode-icon-arrow-small-down-font-family: 'codicon';
    --vscode-icon-arrow-small-left-content: '\ea9e';
    --vscode-icon-arrow-small-left-font-family: 'codicon';
    --vscode-icon-arrow-small-right-content: '\ea9f';
    --vscode-icon-arrow-small-right-font-family: 'codicon';
    --vscode-icon-arrow-small-up-content: '\eaa0';
    --vscode-icon-arrow-small-up-font-family: 'codicon';
    --vscode-icon-arrow-up-content: '\eaa1';
    --vscode-icon-arrow-up-font-family: 'codicon';
    --vscode-icon-bell-content: '\eaa2';
    --vscode-icon-bell-font-family: 'codicon';
    --vscode-icon-bold-content: '\eaa3';
    --vscode-icon-bold-font-family: 'codicon';
    --vscode-icon-book-content: '\eaa4';
    --vscode-icon-book-font-family: 'codicon';
    --vscode-icon-bookmark-content: '\eaa5';
    --vscode-icon-bookmark-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-conditional-unverified-content: '\eaa6';
    --vscode-icon-debug-breakpoint-conditional-unverified-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-conditional-content: '\eaa7';
    --vscode-icon-debug-breakpoint-conditional-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-conditional-disabled-content: '\eaa7';
    --vscode-icon-debug-breakpoint-conditional-disabled-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-data-unverified-content: '\eaa8';
    --vscode-icon-debug-breakpoint-data-unverified-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-data-content: '\eaa9';
    --vscode-icon-debug-breakpoint-data-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-data-disabled-content: '\eaa9';
    --vscode-icon-debug-breakpoint-data-disabled-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-log-unverified-content: '\eaaa';
    --vscode-icon-debug-breakpoint-log-unverified-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-log-content: '\eaab';
    --vscode-icon-debug-breakpoint-log-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-log-disabled-content: '\eaab';
    --vscode-icon-debug-breakpoint-log-disabled-font-family: 'codicon';
    --vscode-icon-briefcase-content: '\eaac';
    --vscode-icon-briefcase-font-family: 'codicon';
    --vscode-icon-broadcast-content: '\eaad';
    --vscode-icon-broadcast-font-family: 'codicon';
    --vscode-icon-browser-content: '\eaae';
    --vscode-icon-browser-font-family: 'codicon';
    --vscode-icon-bug-content: '\eaaf';
    --vscode-icon-bug-font-family: 'codicon';
    --vscode-icon-calendar-content: '\eab0';
    --vscode-icon-calendar-font-family: 'codicon';
    --vscode-icon-case-sensitive-content: '\eab1';
    --vscode-icon-case-sensitive-font-family: 'codicon';
    --vscode-icon-check-content: '\eab2';
    --vscode-icon-check-font-family: 'codicon';
    --vscode-icon-checklist-content: '\eab3';
    --vscode-icon-checklist-font-family: 'codicon';
    --vscode-icon-chevron-down-content: '\eab4';
    --vscode-icon-chevron-down-font-family: 'codicon';
    --vscode-icon-chevron-left-content: '\eab5';
    --vscode-icon-chevron-left-font-family: 'codicon';
    --vscode-icon-chevron-right-content: '\eab6';
    --vscode-icon-chevron-right-font-family: 'codicon';
    --vscode-icon-chevron-up-content: '\eab7';
    --vscode-icon-chevron-up-font-family: 'codicon';
    --vscode-icon-chrome-close-content: '\eab8';
    --vscode-icon-chrome-close-font-family: 'codicon';
    --vscode-icon-chrome-maximize-content: '\eab9';
    --vscode-icon-chrome-maximize-font-family: 'codicon';
    --vscode-icon-chrome-minimize-content: '\eaba';
    --vscode-icon-chrome-minimize-font-family: 'codicon';
    --vscode-icon-chrome-restore-content: '\eabb';
    --vscode-icon-chrome-restore-font-family: 'codicon';
    --vscode-icon-circle-outline-content: '\eabc';
    --vscode-icon-circle-outline-font-family: 'codicon';
    --vscode-icon-circle-content: '\eabc';
    --vscode-icon-circle-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-unverified-content: '\eabc';
    --vscode-icon-debug-breakpoint-unverified-font-family: 'codicon';
    --vscode-icon-terminal-decoration-incomplete-content: '\eabc';
    --vscode-icon-terminal-decoration-incomplete-font-family: 'codicon';
    --vscode-icon-circle-slash-content: '\eabd';
    --vscode-icon-circle-slash-font-family: 'codicon';
    --vscode-icon-circuit-board-content: '\eabe';
    --vscode-icon-circuit-board-font-family: 'codicon';
    --vscode-icon-clear-all-content: '\eabf';
    --vscode-icon-clear-all-font-family: 'codicon';
    --vscode-icon-clippy-content: '\eac0';
    --vscode-icon-clippy-font-family: 'codicon';
    --vscode-icon-close-all-content: '\eac1';
    --vscode-icon-close-all-font-family: 'codicon';
    --vscode-icon-cloud-download-content: '\eac2';
    --vscode-icon-cloud-download-font-family: 'codicon';
    --vscode-icon-cloud-upload-content: '\eac3';
    --vscode-icon-cloud-upload-font-family: 'codicon';
    --vscode-icon-code-content: '\eac4';
    --vscode-icon-code-font-family: 'codicon';
    --vscode-icon-collapse-all-content: '\eac5';
    --vscode-icon-collapse-all-font-family: 'codicon';
    --vscode-icon-color-mode-content: '\eac6';
    --vscode-icon-color-mode-font-family: 'codicon';
    --vscode-icon-comment-discussion-content: '\eac7';
    --vscode-icon-comment-discussion-font-family: 'codicon';
    --vscode-icon-credit-card-content: '\eac9';
    --vscode-icon-credit-card-font-family: 'codicon';
    --vscode-icon-dash-content: '\eacc';
    --vscode-icon-dash-font-family: 'codicon';
    --vscode-icon-dashboard-content: '\eacd';
    --vscode-icon-dashboard-font-family: 'codicon';
    --vscode-icon-database-content: '\eace';
    --vscode-icon-database-font-family: 'codicon';
    --vscode-icon-debug-continue-content: '\eacf';
    --vscode-icon-debug-continue-font-family: 'codicon';
    --vscode-icon-debug-disconnect-content: '\ead0';
    --vscode-icon-debug-disconnect-font-family: 'codicon';
    --vscode-icon-debug-pause-content: '\ead1';
    --vscode-icon-debug-pause-font-family: 'codicon';
    --vscode-icon-debug-restart-content: '\ead2';
    --vscode-icon-debug-restart-font-family: 'codicon';
    --vscode-icon-debug-start-content: '\ead3';
    --vscode-icon-debug-start-font-family: 'codicon';
    --vscode-icon-debug-step-into-content: '\ead4';
    --vscode-icon-debug-step-into-font-family: 'codicon';
    --vscode-icon-debug-step-out-content: '\ead5';
    --vscode-icon-debug-step-out-font-family: 'codicon';
    --vscode-icon-debug-step-over-content: '\ead6';
    --vscode-icon-debug-step-over-font-family: 'codicon';
    --vscode-icon-debug-stop-content: '\ead7';
    --vscode-icon-debug-stop-font-family: 'codicon';
    --vscode-icon-debug-content: '\ead8';
    --vscode-icon-debug-font-family: 'codicon';
    --vscode-icon-device-camera-video-content: '\ead9';
    --vscode-icon-device-camera-video-font-family: 'codicon';
    --vscode-icon-device-camera-content: '\eada';
    --vscode-icon-device-camera-font-family: 'codicon';
    --vscode-icon-device-mobile-content: '\eadb';
    --vscode-icon-device-mobile-font-family: 'codicon';
    --vscode-icon-diff-added-content: '\eadc';
    --vscode-icon-diff-added-font-family: 'codicon';
    --vscode-icon-diff-ignored-content: '\eadd';
    --vscode-icon-diff-ignored-font-family: 'codicon';
    --vscode-icon-diff-modified-content: '\eade';
    --vscode-icon-diff-modified-font-family: 'codicon';
    --vscode-icon-diff-removed-content: '\eadf';
    --vscode-icon-diff-removed-font-family: 'codicon';
    --vscode-icon-diff-renamed-content: '\eae0';
    --vscode-icon-diff-renamed-font-family: 'codicon';
    --vscode-icon-diff-content: '\eae1';
    --vscode-icon-diff-font-family: 'codicon';
    --vscode-icon-diff-sidebyside-content: '\eae1';
    --vscode-icon-diff-sidebyside-font-family: 'codicon';
    --vscode-icon-discard-content: '\eae2';
    --vscode-icon-discard-font-family: 'codicon';
    --vscode-icon-editor-layout-content: '\eae3';
    --vscode-icon-editor-layout-font-family: 'codicon';
    --vscode-icon-empty-window-content: '\eae4';
    --vscode-icon-empty-window-font-family: 'codicon';
    --vscode-icon-exclude-content: '\eae5';
    --vscode-icon-exclude-font-family: 'codicon';
    --vscode-icon-extensions-content: '\eae6';
    --vscode-icon-extensions-font-family: 'codicon';
    --vscode-icon-eye-closed-content: '\eae7';
    --vscode-icon-eye-closed-font-family: 'codicon';
    --vscode-icon-file-binary-content: '\eae8';
    --vscode-icon-file-binary-font-family: 'codicon';
    --vscode-icon-file-code-content: '\eae9';
    --vscode-icon-file-code-font-family: 'codicon';
    --vscode-icon-file-media-content: '\eaea';
    --vscode-icon-file-media-font-family: 'codicon';
    --vscode-icon-file-pdf-content: '\eaeb';
    --vscode-icon-file-pdf-font-family: 'codicon';
    --vscode-icon-file-submodule-content: '\eaec';
    --vscode-icon-file-submodule-font-family: 'codicon';
    --vscode-icon-file-symlink-directory-content: '\eaed';
    --vscode-icon-file-symlink-directory-font-family: 'codicon';
    --vscode-icon-file-symlink-file-content: '\eaee';
    --vscode-icon-file-symlink-file-font-family: 'codicon';
    --vscode-icon-file-zip-content: '\eaef';
    --vscode-icon-file-zip-font-family: 'codicon';
    --vscode-icon-files-content: '\eaf0';
    --vscode-icon-files-font-family: 'codicon';
    --vscode-icon-filter-content: '\eaf1';
    --vscode-icon-filter-font-family: 'codicon';
    --vscode-icon-flame-content: '\eaf2';
    --vscode-icon-flame-font-family: 'codicon';
    --vscode-icon-fold-down-content: '\eaf3';
    --vscode-icon-fold-down-font-family: 'codicon';
    --vscode-icon-fold-up-content: '\eaf4';
    --vscode-icon-fold-up-font-family: 'codicon';
    --vscode-icon-fold-content: '\eaf5';
    --vscode-icon-fold-font-family: 'codicon';
    --vscode-icon-folder-active-content: '\eaf6';
    --vscode-icon-folder-active-font-family: 'codicon';
    --vscode-icon-folder-opened-content: '\eaf7';
    --vscode-icon-folder-opened-font-family: 'codicon';
    --vscode-icon-gear-content: '\eaf8';
    --vscode-icon-gear-font-family: 'codicon';
    --vscode-icon-gift-content: '\eaf9';
    --vscode-icon-gift-font-family: 'codicon';
    --vscode-icon-gist-secret-content: '\eafa';
    --vscode-icon-gist-secret-font-family: 'codicon';
    --vscode-icon-gist-content: '\eafb';
    --vscode-icon-gist-font-family: 'codicon';
    --vscode-icon-git-commit-content: '\eafc';
    --vscode-icon-git-commit-font-family: 'codicon';
    --vscode-icon-git-compare-content: '\eafd';
    --vscode-icon-git-compare-font-family: 'codicon';
    --vscode-icon-compare-changes-content: '\eafd';
    --vscode-icon-compare-changes-font-family: 'codicon';
    --vscode-icon-git-merge-content: '\eafe';
    --vscode-icon-git-merge-font-family: 'codicon';
    --vscode-icon-github-action-content: '\eaff';
    --vscode-icon-github-action-font-family: 'codicon';
    --vscode-icon-github-alt-content: '\eb00';
    --vscode-icon-github-alt-font-family: 'codicon';
    --vscode-icon-globe-content: '\eb01';
    --vscode-icon-globe-font-family: 'codicon';
    --vscode-icon-grabber-content: '\eb02';
    --vscode-icon-grabber-font-family: 'codicon';
    --vscode-icon-graph-content: '\eb03';
    --vscode-icon-graph-font-family: 'codicon';
    --vscode-icon-gripper-content: '\eb04';
    --vscode-icon-gripper-font-family: 'codicon';
    --vscode-icon-heart-content: '\eb05';
    --vscode-icon-heart-font-family: 'codicon';
    --vscode-icon-home-content: '\eb06';
    --vscode-icon-home-font-family: 'codicon';
    --vscode-icon-horizontal-rule-content: '\eb07';
    --vscode-icon-horizontal-rule-font-family: 'codicon';
    --vscode-icon-hubot-content: '\eb08';
    --vscode-icon-hubot-font-family: 'codicon';
    --vscode-icon-inbox-content: '\eb09';
    --vscode-icon-inbox-font-family: 'codicon';
    --vscode-icon-issue-reopened-content: '\eb0b';
    --vscode-icon-issue-reopened-font-family: 'codicon';
    --vscode-icon-issues-content: '\eb0c';
    --vscode-icon-issues-font-family: 'codicon';
    --vscode-icon-italic-content: '\eb0d';
    --vscode-icon-italic-font-family: 'codicon';
    --vscode-icon-jersey-content: '\eb0e';
    --vscode-icon-jersey-font-family: 'codicon';
    --vscode-icon-json-content: '\eb0f';
    --vscode-icon-json-font-family: 'codicon';
    --vscode-icon-kebab-vertical-content: '\eb10';
    --vscode-icon-kebab-vertical-font-family: 'codicon';
    --vscode-icon-key-content: '\eb11';
    --vscode-icon-key-font-family: 'codicon';
    --vscode-icon-law-content: '\eb12';
    --vscode-icon-law-font-family: 'codicon';
    --vscode-icon-lightbulb-autofix-content: '\eb13';
    --vscode-icon-lightbulb-autofix-font-family: 'codicon';
    --vscode-icon-link-external-content: '\eb14';
    --vscode-icon-link-external-font-family: 'codicon';
    --vscode-icon-link-content: '\eb15';
    --vscode-icon-link-font-family: 'codicon';
    --vscode-icon-list-ordered-content: '\eb16';
    --vscode-icon-list-ordered-font-family: 'codicon';
    --vscode-icon-list-unordered-content: '\eb17';
    --vscode-icon-list-unordered-font-family: 'codicon';
    --vscode-icon-live-share-content: '\eb18';
    --vscode-icon-live-share-font-family: 'codicon';
    --vscode-icon-loading-content: '\eb19';
    --vscode-icon-loading-font-family: 'codicon';
    --vscode-icon-location-content: '\eb1a';
    --vscode-icon-location-font-family: 'codicon';
    --vscode-icon-mail-read-content: '\eb1b';
    --vscode-icon-mail-read-font-family: 'codicon';
    --vscode-icon-mail-content: '\eb1c';
    --vscode-icon-mail-font-family: 'codicon';
    --vscode-icon-markdown-content: '\eb1d';
    --vscode-icon-markdown-font-family: 'codicon';
    --vscode-icon-megaphone-content: '\eb1e';
    --vscode-icon-megaphone-font-family: 'codicon';
    --vscode-icon-mention-content: '\eb1f';
    --vscode-icon-mention-font-family: 'codicon';
    --vscode-icon-milestone-content: '\eb20';
    --vscode-icon-milestone-font-family: 'codicon';
    --vscode-icon-git-pull-request-milestone-content: '\eb20';
    --vscode-icon-git-pull-request-milestone-font-family: 'codicon';
    --vscode-icon-mortar-board-content: '\eb21';
    --vscode-icon-mortar-board-font-family: 'codicon';
    --vscode-icon-move-content: '\eb22';
    --vscode-icon-move-font-family: 'codicon';
    --vscode-icon-multiple-windows-content: '\eb23';
    --vscode-icon-multiple-windows-font-family: 'codicon';
    --vscode-icon-mute-content: '\eb24';
    --vscode-icon-mute-font-family: 'codicon';
    --vscode-icon-no-newline-content: '\eb25';
    --vscode-icon-no-newline-font-family: 'codicon';
    --vscode-icon-note-content: '\eb26';
    --vscode-icon-note-font-family: 'codicon';
    --vscode-icon-octoface-content: '\eb27';
    --vscode-icon-octoface-font-family: 'codicon';
    --vscode-icon-open-preview-content: '\eb28';
    --vscode-icon-open-preview-font-family: 'codicon';
    --vscode-icon-package-content: '\eb29';
    --vscode-icon-package-font-family: 'codicon';
    --vscode-icon-paintcan-content: '\eb2a';
    --vscode-icon-paintcan-font-family: 'codicon';
    --vscode-icon-pin-content: '\eb2b';
    --vscode-icon-pin-font-family: 'codicon';
    --vscode-icon-play-content: '\eb2c';
    --vscode-icon-play-font-family: 'codicon';
    --vscode-icon-run-content: '\eb2c';
    --vscode-icon-run-font-family: 'codicon';
    --vscode-icon-plug-content: '\eb2d';
    --vscode-icon-plug-font-family: 'codicon';
    --vscode-icon-preserve-case-content: '\eb2e';
    --vscode-icon-preserve-case-font-family: 'codicon';
    --vscode-icon-preview-content: '\eb2f';
    --vscode-icon-preview-font-family: 'codicon';
    --vscode-icon-project-content: '\eb30';
    --vscode-icon-project-font-family: 'codicon';
    --vscode-icon-pulse-content: '\eb31';
    --vscode-icon-pulse-font-family: 'codicon';
    --vscode-icon-question-content: '\eb32';
    --vscode-icon-question-font-family: 'codicon';
    --vscode-icon-quote-content: '\eb33';
    --vscode-icon-quote-font-family: 'codicon';
    --vscode-icon-radio-tower-content: '\eb34';
    --vscode-icon-radio-tower-font-family: 'codicon';
    --vscode-icon-reactions-content: '\eb35';
    --vscode-icon-reactions-font-family: 'codicon';
    --vscode-icon-references-content: '\eb36';
    --vscode-icon-references-font-family: 'codicon';
    --vscode-icon-refresh-content: '\eb37';
    --vscode-icon-refresh-font-family: 'codicon';
    --vscode-icon-regex-content: '\eb38';
    --vscode-icon-regex-font-family: 'codicon';
    --vscode-icon-remote-explorer-content: '\eb39';
    --vscode-icon-remote-explorer-font-family: 'codicon';
    --vscode-icon-remote-content: '\eb3a';
    --vscode-icon-remote-font-family: 'codicon';
    --vscode-icon-remove-content: '\eb3b';
    --vscode-icon-remove-font-family: 'codicon';
    --vscode-icon-replace-all-content: '\eb3c';
    --vscode-icon-replace-all-font-family: 'codicon';
    --vscode-icon-replace-content: '\eb3d';
    --vscode-icon-replace-font-family: 'codicon';
    --vscode-icon-repo-clone-content: '\eb3e';
    --vscode-icon-repo-clone-font-family: 'codicon';
    --vscode-icon-repo-force-push-content: '\eb3f';
    --vscode-icon-repo-force-push-font-family: 'codicon';
    --vscode-icon-repo-pull-content: '\eb40';
    --vscode-icon-repo-pull-font-family: 'codicon';
    --vscode-icon-repo-push-content: '\eb41';
    --vscode-icon-repo-push-font-family: 'codicon';
    --vscode-icon-report-content: '\eb42';
    --vscode-icon-report-font-family: 'codicon';
    --vscode-icon-request-changes-content: '\eb43';
    --vscode-icon-request-changes-font-family: 'codicon';
    --vscode-icon-rocket-content: '\eb44';
    --vscode-icon-rocket-font-family: 'codicon';
    --vscode-icon-root-folder-opened-content: '\eb45';
    --vscode-icon-root-folder-opened-font-family: 'codicon';
    --vscode-icon-root-folder-content: '\eb46';
    --vscode-icon-root-folder-font-family: 'codicon';
    --vscode-icon-rss-content: '\eb47';
    --vscode-icon-rss-font-family: 'codicon';
    --vscode-icon-ruby-content: '\eb48';
    --vscode-icon-ruby-font-family: 'codicon';
    --vscode-icon-save-all-content: '\eb49';
    --vscode-icon-save-all-font-family: 'codicon';
    --vscode-icon-save-as-content: '\eb4a';
    --vscode-icon-save-as-font-family: 'codicon';
    --vscode-icon-save-content: '\eb4b';
    --vscode-icon-save-font-family: 'codicon';
    --vscode-icon-screen-full-content: '\eb4c';
    --vscode-icon-screen-full-font-family: 'codicon';
    --vscode-icon-screen-normal-content: '\eb4d';
    --vscode-icon-screen-normal-font-family: 'codicon';
    --vscode-icon-search-stop-content: '\eb4e';
    --vscode-icon-search-stop-font-family: 'codicon';
    --vscode-icon-server-content: '\eb50';
    --vscode-icon-server-font-family: 'codicon';
    --vscode-icon-settings-gear-content: '\eb51';
    --vscode-icon-settings-gear-font-family: 'codicon';
    --vscode-icon-settings-content: '\eb52';
    --vscode-icon-settings-font-family: 'codicon';
    --vscode-icon-shield-content: '\eb53';
    --vscode-icon-shield-font-family: 'codicon';
    --vscode-icon-smiley-content: '\eb54';
    --vscode-icon-smiley-font-family: 'codicon';
    --vscode-icon-sort-precedence-content: '\eb55';
    --vscode-icon-sort-precedence-font-family: 'codicon';
    --vscode-icon-split-horizontal-content: '\eb56';
    --vscode-icon-split-horizontal-font-family: 'codicon';
    --vscode-icon-split-vertical-content: '\eb57';
    --vscode-icon-split-vertical-font-family: 'codicon';
    --vscode-icon-squirrel-content: '\eb58';
    --vscode-icon-squirrel-font-family: 'codicon';
    --vscode-icon-star-full-content: '\eb59';
    --vscode-icon-star-full-font-family: 'codicon';
    --vscode-icon-star-half-content: '\eb5a';
    --vscode-icon-star-half-font-family: 'codicon';
    --vscode-icon-symbol-class-content: '\eb5b';
    --vscode-icon-symbol-class-font-family: 'codicon';
    --vscode-icon-symbol-color-content: '\eb5c';
    --vscode-icon-symbol-color-font-family: 'codicon';
    --vscode-icon-symbol-constant-content: '\eb5d';
    --vscode-icon-symbol-constant-font-family: 'codicon';
    --vscode-icon-symbol-enum-member-content: '\eb5e';
    --vscode-icon-symbol-enum-member-font-family: 'codicon';
    --vscode-icon-symbol-field-content: '\eb5f';
    --vscode-icon-symbol-field-font-family: 'codicon';
    --vscode-icon-symbol-file-content: '\eb60';
    --vscode-icon-symbol-file-font-family: 'codicon';
    --vscode-icon-symbol-interface-content: '\eb61';
    --vscode-icon-symbol-interface-font-family: 'codicon';
    --vscode-icon-symbol-keyword-content: '\eb62';
    --vscode-icon-symbol-keyword-font-family: 'codicon';
    --vscode-icon-symbol-misc-content: '\eb63';
    --vscode-icon-symbol-misc-font-family: 'codicon';
    --vscode-icon-symbol-operator-content: '\eb64';
    --vscode-icon-symbol-operator-font-family: 'codicon';
    --vscode-icon-symbol-property-content: '\eb65';
    --vscode-icon-symbol-property-font-family: 'codicon';
    --vscode-icon-wrench-content: '\eb65';
    --vscode-icon-wrench-font-family: 'codicon';
    --vscode-icon-wrench-subaction-content: '\eb65';
    --vscode-icon-wrench-subaction-font-family: 'codicon';
    --vscode-icon-symbol-snippet-content: '\eb66';
    --vscode-icon-symbol-snippet-font-family: 'codicon';
    --vscode-icon-tasklist-content: '\eb67';
    --vscode-icon-tasklist-font-family: 'codicon';
    --vscode-icon-telescope-content: '\eb68';
    --vscode-icon-telescope-font-family: 'codicon';
    --vscode-icon-text-size-content: '\eb69';
    --vscode-icon-text-size-font-family: 'codicon';
    --vscode-icon-three-bars-content: '\eb6a';
    --vscode-icon-three-bars-font-family: 'codicon';
    --vscode-icon-thumbsdown-content: '\eb6b';
    --vscode-icon-thumbsdown-font-family: 'codicon';
    --vscode-icon-thumbsup-content: '\eb6c';
    --vscode-icon-thumbsup-font-family: 'codicon';
    --vscode-icon-tools-content: '\eb6d';
    --vscode-icon-tools-font-family: 'codicon';
    --vscode-icon-triangle-down-content: '\eb6e';
    --vscode-icon-triangle-down-font-family: 'codicon';
    --vscode-icon-triangle-left-content: '\eb6f';
    --vscode-icon-triangle-left-font-family: 'codicon';
    --vscode-icon-triangle-right-content: '\eb70';
    --vscode-icon-triangle-right-font-family: 'codicon';
    --vscode-icon-triangle-up-content: '\eb71';
    --vscode-icon-triangle-up-font-family: 'codicon';
    --vscode-icon-twitter-content: '\eb72';
    --vscode-icon-twitter-font-family: 'codicon';
    --vscode-icon-unfold-content: '\eb73';
    --vscode-icon-unfold-font-family: 'codicon';
    --vscode-icon-unlock-content: '\eb74';
    --vscode-icon-unlock-font-family: 'codicon';
    --vscode-icon-unmute-content: '\eb75';
    --vscode-icon-unmute-font-family: 'codicon';
    --vscode-icon-unverified-content: '\eb76';
    --vscode-icon-unverified-font-family: 'codicon';
    --vscode-icon-verified-content: '\eb77';
    --vscode-icon-verified-font-family: 'codicon';
    --vscode-icon-versions-content: '\eb78';
    --vscode-icon-versions-font-family: 'codicon';
    --vscode-icon-vm-active-content: '\eb79';
    --vscode-icon-vm-active-font-family: 'codicon';
    --vscode-icon-vm-outline-content: '\eb7a';
    --vscode-icon-vm-outline-font-family: 'codicon';
    --vscode-icon-vm-running-content: '\eb7b';
    --vscode-icon-vm-running-font-family: 'codicon';
    --vscode-icon-watch-content: '\eb7c';
    --vscode-icon-watch-font-family: 'codicon';
    --vscode-icon-whitespace-content: '\eb7d';
    --vscode-icon-whitespace-font-family: 'codicon';
    --vscode-icon-whole-word-content: '\eb7e';
    --vscode-icon-whole-word-font-family: 'codicon';
    --vscode-icon-window-content: '\eb7f';
    --vscode-icon-window-font-family: 'codicon';
    --vscode-icon-word-wrap-content: '\eb80';
    --vscode-icon-word-wrap-font-family: 'codicon';
    --vscode-icon-zoom-in-content: '\eb81';
    --vscode-icon-zoom-in-font-family: 'codicon';
    --vscode-icon-zoom-out-content: '\eb82';
    --vscode-icon-zoom-out-font-family: 'codicon';
    --vscode-icon-list-filter-content: '\eb83';
    --vscode-icon-list-filter-font-family: 'codicon';
    --vscode-icon-list-flat-content: '\eb84';
    --vscode-icon-list-flat-font-family: 'codicon';
    --vscode-icon-list-selection-content: '\eb85';
    --vscode-icon-list-selection-font-family: 'codicon';
    --vscode-icon-selection-content: '\eb85';
    --vscode-icon-selection-font-family: 'codicon';
    --vscode-icon-list-tree-content: '\eb86';
    --vscode-icon-list-tree-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-function-unverified-content: '\eb87';
    --vscode-icon-debug-breakpoint-function-unverified-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-function-content: '\eb88';
    --vscode-icon-debug-breakpoint-function-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-function-disabled-content: '\eb88';
    --vscode-icon-debug-breakpoint-function-disabled-font-family: 'codicon';
    --vscode-icon-debug-stackframe-active-content: '\eb89';
    --vscode-icon-debug-stackframe-active-font-family: 'codicon';
    --vscode-icon-circle-small-filled-content: '\eb8a';
    --vscode-icon-circle-small-filled-font-family: 'codicon';
    --vscode-icon-debug-stackframe-dot-content: '\eb8a';
    --vscode-icon-debug-stackframe-dot-font-family: 'codicon';
    --vscode-icon-terminal-decoration-mark-content: '\eb8a';
    --vscode-icon-terminal-decoration-mark-font-family: 'codicon';
    --vscode-icon-debug-stackframe-content: '\eb8b';
    --vscode-icon-debug-stackframe-font-family: 'codicon';
    --vscode-icon-debug-stackframe-focused-content: '\eb8b';
    --vscode-icon-debug-stackframe-focused-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-unsupported-content: '\eb8c';
    --vscode-icon-debug-breakpoint-unsupported-font-family: 'codicon';
    --vscode-icon-symbol-string-content: '\eb8d';
    --vscode-icon-symbol-string-font-family: 'codicon';
    --vscode-icon-debug-reverse-continue-content: '\eb8e';
    --vscode-icon-debug-reverse-continue-font-family: 'codicon';
    --vscode-icon-debug-step-back-content: '\eb8f';
    --vscode-icon-debug-step-back-font-family: 'codicon';
    --vscode-icon-debug-restart-frame-content: '\eb90';
    --vscode-icon-debug-restart-frame-font-family: 'codicon';
    --vscode-icon-debug-alt-content: '\eb91';
    --vscode-icon-debug-alt-font-family: 'codicon';
    --vscode-icon-call-incoming-content: '\eb92';
    --vscode-icon-call-incoming-font-family: 'codicon';
    --vscode-icon-call-outgoing-content: '\eb93';
    --vscode-icon-call-outgoing-font-family: 'codicon';
    --vscode-icon-menu-content: '\eb94';
    --vscode-icon-menu-font-family: 'codicon';
    --vscode-icon-expand-all-content: '\eb95';
    --vscode-icon-expand-all-font-family: 'codicon';
    --vscode-icon-feedback-content: '\eb96';
    --vscode-icon-feedback-font-family: 'codicon';
    --vscode-icon-git-pull-request-reviewer-content: '\eb96';
    --vscode-icon-git-pull-request-reviewer-font-family: 'codicon';
    --vscode-icon-group-by-ref-type-content: '\eb97';
    --vscode-icon-group-by-ref-type-font-family: 'codicon';
    --vscode-icon-ungroup-by-ref-type-content: '\eb98';
    --vscode-icon-ungroup-by-ref-type-font-family: 'codicon';
    --vscode-icon-account-content: '\eb99';
    --vscode-icon-account-font-family: 'codicon';
    --vscode-icon-git-pull-request-assignee-content: '\eb99';
    --vscode-icon-git-pull-request-assignee-font-family: 'codicon';
    --vscode-icon-bell-dot-content: '\eb9a';
    --vscode-icon-bell-dot-font-family: 'codicon';
    --vscode-icon-debug-console-content: '\eb9b';
    --vscode-icon-debug-console-font-family: 'codicon';
    --vscode-icon-library-content: '\eb9c';
    --vscode-icon-library-font-family: 'codicon';
    --vscode-icon-output-content: '\eb9d';
    --vscode-icon-output-font-family: 'codicon';
    --vscode-icon-run-all-content: '\eb9e';
    --vscode-icon-run-all-font-family: 'codicon';
    --vscode-icon-sync-ignored-content: '\eb9f';
    --vscode-icon-sync-ignored-font-family: 'codicon';
    --vscode-icon-pinned-content: '\eba0';
    --vscode-icon-pinned-font-family: 'codicon';
    --vscode-icon-github-inverted-content: '\eba1';
    --vscode-icon-github-inverted-font-family: 'codicon';
    --vscode-icon-server-process-content: '\eba2';
    --vscode-icon-server-process-font-family: 'codicon';
    --vscode-icon-server-environment-content: '\eba3';
    --vscode-icon-server-environment-font-family: 'codicon';
    --vscode-icon-pass-content: '\eba4';
    --vscode-icon-pass-font-family: 'codicon';
    --vscode-icon-issue-closed-content: '\eba4';
    --vscode-icon-issue-closed-font-family: 'codicon';
    --vscode-icon-stop-circle-content: '\eba5';
    --vscode-icon-stop-circle-font-family: 'codicon';
    --vscode-icon-play-circle-content: '\eba6';
    --vscode-icon-play-circle-font-family: 'codicon';
    --vscode-icon-record-content: '\eba7';
    --vscode-icon-record-font-family: 'codicon';
    --vscode-icon-debug-alt-small-content: '\eba8';
    --vscode-icon-debug-alt-small-font-family: 'codicon';
    --vscode-icon-vm-connect-content: '\eba9';
    --vscode-icon-vm-connect-font-family: 'codicon';
    --vscode-icon-cloud-content: '\ebaa';
    --vscode-icon-cloud-font-family: 'codicon';
    --vscode-icon-merge-content: '\ebab';
    --vscode-icon-merge-font-family: 'codicon';
    --vscode-icon-export-content: '\ebac';
    --vscode-icon-export-font-family: 'codicon';
    --vscode-icon-graph-left-content: '\ebad';
    --vscode-icon-graph-left-font-family: 'codicon';
    --vscode-icon-magnet-content: '\ebae';
    --vscode-icon-magnet-font-family: 'codicon';
    --vscode-icon-notebook-content: '\ebaf';
    --vscode-icon-notebook-font-family: 'codicon';
    --vscode-icon-redo-content: '\ebb0';
    --vscode-icon-redo-font-family: 'codicon';
    --vscode-icon-check-all-content: '\ebb1';
    --vscode-icon-check-all-font-family: 'codicon';
    --vscode-icon-pinned-dirty-content: '\ebb2';
    --vscode-icon-pinned-dirty-font-family: 'codicon';
    --vscode-icon-pass-filled-content: '\ebb3';
    --vscode-icon-pass-filled-font-family: 'codicon';
    --vscode-icon-circle-large-filled-content: '\ebb4';
    --vscode-icon-circle-large-filled-font-family: 'codicon';
    --vscode-icon-circle-large-content: '\ebb5';
    --vscode-icon-circle-large-font-family: 'codicon';
    --vscode-icon-circle-large-outline-content: '\ebb5';
    --vscode-icon-circle-large-outline-font-family: 'codicon';
    --vscode-icon-combine-content: '\ebb6';
    --vscode-icon-combine-font-family: 'codicon';
    --vscode-icon-gather-content: '\ebb6';
    --vscode-icon-gather-font-family: 'codicon';
    --vscode-icon-table-content: '\ebb7';
    --vscode-icon-table-font-family: 'codicon';
    --vscode-icon-variable-group-content: '\ebb8';
    --vscode-icon-variable-group-font-family: 'codicon';
    --vscode-icon-type-hierarchy-content: '\ebb9';
    --vscode-icon-type-hierarchy-font-family: 'codicon';
    --vscode-icon-type-hierarchy-sub-content: '\ebba';
    --vscode-icon-type-hierarchy-sub-font-family: 'codicon';
    --vscode-icon-type-hierarchy-super-content: '\ebbb';
    --vscode-icon-type-hierarchy-super-font-family: 'codicon';
    --vscode-icon-git-pull-request-create-content: '\ebbc';
    --vscode-icon-git-pull-request-create-font-family: 'codicon';
    --vscode-icon-run-above-content: '\ebbd';
    --vscode-icon-run-above-font-family: 'codicon';
    --vscode-icon-run-below-content: '\ebbe';
    --vscode-icon-run-below-font-family: 'codicon';
    --vscode-icon-notebook-template-content: '\ebbf';
    --vscode-icon-notebook-template-font-family: 'codicon';
    --vscode-icon-debug-rerun-content: '\ebc0';
    --vscode-icon-debug-rerun-font-family: 'codicon';
    --vscode-icon-workspace-trusted-content: '\ebc1';
    --vscode-icon-workspace-trusted-font-family: 'codicon';
    --vscode-icon-workspace-untrusted-content: '\ebc2';
    --vscode-icon-workspace-untrusted-font-family: 'codicon';
    --vscode-icon-workspace-unknown-content: '\ebc3';
    --vscode-icon-workspace-unknown-font-family: 'codicon';
    --vscode-icon-terminal-cmd-content: '\ebc4';
    --vscode-icon-terminal-cmd-font-family: 'codicon';
    --vscode-icon-terminal-debian-content: '\ebc5';
    --vscode-icon-terminal-debian-font-family: 'codicon';
    --vscode-icon-terminal-linux-content: '\ebc6';
    --vscode-icon-terminal-linux-font-family: 'codicon';
    --vscode-icon-terminal-powershell-content: '\ebc7';
    --vscode-icon-terminal-powershell-font-family: 'codicon';
    --vscode-icon-terminal-tmux-content: '\ebc8';
    --vscode-icon-terminal-tmux-font-family: 'codicon';
    --vscode-icon-terminal-ubuntu-content: '\ebc9';
    --vscode-icon-terminal-ubuntu-font-family: 'codicon';
    --vscode-icon-terminal-bash-content: '\ebca';
    --vscode-icon-terminal-bash-font-family: 'codicon';
    --vscode-icon-arrow-swap-content: '\ebcb';
    --vscode-icon-arrow-swap-font-family: 'codicon';
    --vscode-icon-copy-content: '\ebcc';
    --vscode-icon-copy-font-family: 'codicon';
    --vscode-icon-person-add-content: '\ebcd';
    --vscode-icon-person-add-font-family: 'codicon';
    --vscode-icon-filter-filled-content: '\ebce';
    --vscode-icon-filter-filled-font-family: 'codicon';
    --vscode-icon-wand-content: '\ebcf';
    --vscode-icon-wand-font-family: 'codicon';
    --vscode-icon-debug-line-by-line-content: '\ebd0';
    --vscode-icon-debug-line-by-line-font-family: 'codicon';
    --vscode-icon-inspect-content: '\ebd1';
    --vscode-icon-inspect-font-family: 'codicon';
    --vscode-icon-layers-content: '\ebd2';
    --vscode-icon-layers-font-family: 'codicon';
    --vscode-icon-layers-dot-content: '\ebd3';
    --vscode-icon-layers-dot-font-family: 'codicon';
    --vscode-icon-layers-active-content: '\ebd4';
    --vscode-icon-layers-active-font-family: 'codicon';
    --vscode-icon-compass-content: '\ebd5';
    --vscode-icon-compass-font-family: 'codicon';
    --vscode-icon-compass-dot-content: '\ebd6';
    --vscode-icon-compass-dot-font-family: 'codicon';
    --vscode-icon-compass-active-content: '\ebd7';
    --vscode-icon-compass-active-font-family: 'codicon';
    --vscode-icon-azure-content: '\ebd8';
    --vscode-icon-azure-font-family: 'codicon';
    --vscode-icon-issue-draft-content: '\ebd9';
    --vscode-icon-issue-draft-font-family: 'codicon';
    --vscode-icon-git-pull-request-closed-content: '\ebda';
    --vscode-icon-git-pull-request-closed-font-family: 'codicon';
    --vscode-icon-git-pull-request-draft-content: '\ebdb';
    --vscode-icon-git-pull-request-draft-font-family: 'codicon';
    --vscode-icon-debug-all-content: '\ebdc';
    --vscode-icon-debug-all-font-family: 'codicon';
    --vscode-icon-debug-coverage-content: '\ebdd';
    --vscode-icon-debug-coverage-font-family: 'codicon';
    --vscode-icon-run-errors-content: '\ebde';
    --vscode-icon-run-errors-font-family: 'codicon';
    --vscode-icon-folder-library-content: '\ebdf';
    --vscode-icon-folder-library-font-family: 'codicon';
    --vscode-icon-debug-continue-small-content: '\ebe0';
    --vscode-icon-debug-continue-small-font-family: 'codicon';
    --vscode-icon-beaker-stop-content: '\ebe1';
    --vscode-icon-beaker-stop-font-family: 'codicon';
    --vscode-icon-graph-line-content: '\ebe2';
    --vscode-icon-graph-line-font-family: 'codicon';
    --vscode-icon-graph-scatter-content: '\ebe3';
    --vscode-icon-graph-scatter-font-family: 'codicon';
    --vscode-icon-pie-chart-content: '\ebe4';
    --vscode-icon-pie-chart-font-family: 'codicon';
    --vscode-icon-bracket-content: '\eb0f';
    --vscode-icon-bracket-font-family: 'codicon';
    --vscode-icon-bracket-dot-content: '\ebe5';
    --vscode-icon-bracket-dot-font-family: 'codicon';
    --vscode-icon-bracket-error-content: '\ebe6';
    --vscode-icon-bracket-error-font-family: 'codicon';
    --vscode-icon-lock-small-content: '\ebe7';
    --vscode-icon-lock-small-font-family: 'codicon';
    --vscode-icon-azure-devops-content: '\ebe8';
    --vscode-icon-azure-devops-font-family: 'codicon';
    --vscode-icon-verified-filled-content: '\ebe9';
    --vscode-icon-verified-filled-font-family: 'codicon';
    --vscode-icon-newline-content: '\ebea';
    --vscode-icon-newline-font-family: 'codicon';
    --vscode-icon-layout-content: '\ebeb';
    --vscode-icon-layout-font-family: 'codicon';
    --vscode-icon-layout-activitybar-left-content: '\ebec';
    --vscode-icon-layout-activitybar-left-font-family: 'codicon';
    --vscode-icon-layout-activitybar-right-content: '\ebed';
    --vscode-icon-layout-activitybar-right-font-family: 'codicon';
    --vscode-icon-layout-panel-left-content: '\ebee';
    --vscode-icon-layout-panel-left-font-family: 'codicon';
    --vscode-icon-layout-panel-center-content: '\ebef';
    --vscode-icon-layout-panel-center-font-family: 'codicon';
    --vscode-icon-layout-panel-justify-content: '\ebf0';
    --vscode-icon-layout-panel-justify-font-family: 'codicon';
    --vscode-icon-layout-panel-right-content: '\ebf1';
    --vscode-icon-layout-panel-right-font-family: 'codicon';
    --vscode-icon-layout-panel-content: '\ebf2';
    --vscode-icon-layout-panel-font-family: 'codicon';
    --vscode-icon-layout-sidebar-left-content: '\ebf3';
    --vscode-icon-layout-sidebar-left-font-family: 'codicon';
    --vscode-icon-layout-sidebar-right-content: '\ebf4';
    --vscode-icon-layout-sidebar-right-font-family: 'codicon';
    --vscode-icon-layout-statusbar-content: '\ebf5';
    --vscode-icon-layout-statusbar-font-family: 'codicon';
    --vscode-icon-layout-menubar-content: '\ebf6';
    --vscode-icon-layout-menubar-font-family: 'codicon';
    --vscode-icon-layout-centered-content: '\ebf7';
    --vscode-icon-layout-centered-font-family: 'codicon';
    --vscode-icon-target-content: '\ebf8';
    --vscode-icon-target-font-family: 'codicon';
    --vscode-icon-indent-content: '\ebf9';
    --vscode-icon-indent-font-family: 'codicon';
    --vscode-icon-record-small-content: '\ebfa';
    --vscode-icon-record-small-font-family: 'codicon';
    --vscode-icon-error-small-content: '\ebfb';
    --vscode-icon-error-small-font-family: 'codicon';
    --vscode-icon-terminal-decoration-error-content: '\ebfb';
    --vscode-icon-terminal-decoration-error-font-family: 'codicon';
    --vscode-icon-arrow-circle-down-content: '\ebfc';
    --vscode-icon-arrow-circle-down-font-family: 'codicon';
    --vscode-icon-arrow-circle-left-content: '\ebfd';
    --vscode-icon-arrow-circle-left-font-family: 'codicon';
    --vscode-icon-arrow-circle-right-content: '\ebfe';
    --vscode-icon-arrow-circle-right-font-family: 'codicon';
    --vscode-icon-arrow-circle-up-content: '\ebff';
    --vscode-icon-arrow-circle-up-font-family: 'codicon';
    --vscode-icon-layout-sidebar-right-off-content: '\ec00';
    --vscode-icon-layout-sidebar-right-off-font-family: 'codicon';
    --vscode-icon-layout-panel-off-content: '\ec01';
    --vscode-icon-layout-panel-off-font-family: 'codicon';
    --vscode-icon-layout-sidebar-left-off-content: '\ec02';
    --vscode-icon-layout-sidebar-left-off-font-family: 'codicon';
    --vscode-icon-blank-content: '\ec03';
    --vscode-icon-blank-font-family: 'codicon';
    --vscode-icon-heart-filled-content: '\ec04';
    --vscode-icon-heart-filled-font-family: 'codicon';
    --vscode-icon-map-content: '\ec05';
    --vscode-icon-map-font-family: 'codicon';
    --vscode-icon-map-horizontal-content: '\ec05';
    --vscode-icon-map-horizontal-font-family: 'codicon';
    --vscode-icon-fold-horizontal-content: '\ec05';
    --vscode-icon-fold-horizontal-font-family: 'codicon';
    --vscode-icon-map-filled-content: '\ec06';
    --vscode-icon-map-filled-font-family: 'codicon';
    --vscode-icon-map-horizontal-filled-content: '\ec06';
    --vscode-icon-map-horizontal-filled-font-family: 'codicon';
    --vscode-icon-fold-horizontal-filled-content: '\ec06';
    --vscode-icon-fold-horizontal-filled-font-family: 'codicon';
    --vscode-icon-circle-small-content: '\ec07';
    --vscode-icon-circle-small-font-family: 'codicon';
    --vscode-icon-bell-slash-content: '\ec08';
    --vscode-icon-bell-slash-font-family: 'codicon';
    --vscode-icon-bell-slash-dot-content: '\ec09';
    --vscode-icon-bell-slash-dot-font-family: 'codicon';
    --vscode-icon-comment-unresolved-content: '\ec0a';
    --vscode-icon-comment-unresolved-font-family: 'codicon';
    --vscode-icon-git-pull-request-go-to-changes-content: '\ec0b';
    --vscode-icon-git-pull-request-go-to-changes-font-family: 'codicon';
    --vscode-icon-git-pull-request-new-changes-content: '\ec0c';
    --vscode-icon-git-pull-request-new-changes-font-family: 'codicon';
    --vscode-icon-search-fuzzy-content: '\ec0d';
    --vscode-icon-search-fuzzy-font-family: 'codicon';
    --vscode-icon-comment-draft-content: '\ec0e';
    --vscode-icon-comment-draft-font-family: 'codicon';
    --vscode-icon-send-content: '\ec0f';
    --vscode-icon-send-font-family: 'codicon';
    --vscode-icon-sparkle-content: '\ec10';
    --vscode-icon-sparkle-font-family: 'codicon';
    --vscode-icon-insert-content: '\ec11';
    --vscode-icon-insert-font-family: 'codicon';
    --vscode-icon-mic-content: '\ec12';
    --vscode-icon-mic-font-family: 'codicon';
    --vscode-icon-thumbsdown-filled-content: '\ec13';
    --vscode-icon-thumbsdown-filled-font-family: 'codicon';
    --vscode-icon-thumbsup-filled-content: '\ec14';
    --vscode-icon-thumbsup-filled-font-family: 'codicon';
    --vscode-icon-coffee-content: '\ec15';
    --vscode-icon-coffee-font-family: 'codicon';
    --vscode-icon-snake-content: '\ec16';
    --vscode-icon-snake-font-family: 'codicon';
    --vscode-icon-game-content: '\ec17';
    --vscode-icon-game-font-family: 'codicon';
    --vscode-icon-vr-content: '\ec18';
    --vscode-icon-vr-font-family: 'codicon';
    --vscode-icon-chip-content: '\ec19';
    --vscode-icon-chip-font-family: 'codicon';
    --vscode-icon-piano-content: '\ec1a';
    --vscode-icon-piano-font-family: 'codicon';
    --vscode-icon-music-content: '\ec1b';
    --vscode-icon-music-font-family: 'codicon';
    --vscode-icon-mic-filled-content: '\ec1c';
    --vscode-icon-mic-filled-font-family: 'codicon';
    --vscode-icon-repo-fetch-content: '\ec1d';
    --vscode-icon-repo-fetch-font-family: 'codicon';
    --vscode-icon-copilot-content: '\ec1e';
    --vscode-icon-copilot-font-family: 'codicon';
    --vscode-icon-lightbulb-sparkle-content: '\ec1f';
    --vscode-icon-lightbulb-sparkle-font-family: 'codicon';
    --vscode-icon-robot-content: '\ec20';
    --vscode-icon-robot-font-family: 'codicon';
    --vscode-icon-sparkle-filled-content: '\ec21';
    --vscode-icon-sparkle-filled-font-family: 'codicon';
    --vscode-icon-diff-single-content: '\ec22';
    --vscode-icon-diff-single-font-family: 'codicon';
    --vscode-icon-diff-multiple-content: '\ec23';
    --vscode-icon-diff-multiple-font-family: 'codicon';
    --vscode-icon-surround-with-content: '\ec24';
    --vscode-icon-surround-with-font-family: 'codicon';
    --vscode-icon-share-content: '\ec25';
    --vscode-icon-share-font-family: 'codicon';
    --vscode-icon-git-stash-content: '\ec26';
    --vscode-icon-git-stash-font-family: 'codicon';
    --vscode-icon-git-stash-apply-content: '\ec27';
    --vscode-icon-git-stash-apply-font-family: 'codicon';
    --vscode-icon-git-stash-pop-content: '\ec28';
    --vscode-icon-git-stash-pop-font-family: 'codicon';
    --vscode-icon-vscode-content: '\ec29';
    --vscode-icon-vscode-font-family: 'codicon';
    --vscode-icon-vscode-insiders-content: '\ec2a';
    --vscode-icon-vscode-insiders-font-family: 'codicon';
    --vscode-icon-code-oss-content: '\ec2b';
    --vscode-icon-code-oss-font-family: 'codicon';
    --vscode-icon-run-coverage-content: '\ec2c';
    --vscode-icon-run-coverage-font-family: 'codicon';
    --vscode-icon-run-all-coverage-content: '\ec2d';
    --vscode-icon-run-all-coverage-font-family: 'codicon';
    --vscode-icon-coverage-content: '\ec2e';
    --vscode-icon-coverage-font-family: 'codicon';
    --vscode-icon-github-project-content: '\ec2f';
    --vscode-icon-github-project-font-family: 'codicon';
    --vscode-icon-map-vertical-content: '\ec30';
    --vscode-icon-map-vertical-font-family: 'codicon';
    --vscode-icon-fold-vertical-content: '\ec30';
    --vscode-icon-fold-vertical-font-family: 'codicon';
    --vscode-icon-map-vertical-filled-content: '\ec31';
    --vscode-icon-map-vertical-filled-font-family: 'codicon';
    --vscode-icon-fold-vertical-filled-content: '\ec31';
    --vscode-icon-fold-vertical-filled-font-family: 'codicon';
    --vscode-icon-go-to-search-content: '\ec32';
    --vscode-icon-go-to-search-font-family: 'codicon';
    --vscode-icon-percentage-content: '\ec33';
    --vscode-icon-percentage-font-family: 'codicon';
    --vscode-icon-sort-percentage-content: '\ec33';
    --vscode-icon-sort-percentage-font-family: 'codicon';
    --vscode-icon-attach-content: '\ec34';
    --vscode-icon-attach-font-family: 'codicon';
    --vscode-icon-go-to-editing-session-content: '\ec35';
    --vscode-icon-go-to-editing-session-font-family: 'codicon';
    --vscode-icon-edit-session-content: '\ec36';
    --vscode-icon-edit-session-font-family: 'codicon';
    --vscode-icon-code-review-content: '\ec37';
    --vscode-icon-code-review-font-family: 'codicon';
    --vscode-icon-copilot-warning-content: '\ec38';
    --vscode-icon-copilot-warning-font-family: 'codicon';
    --vscode-icon-python-content: '\ec39';
    --vscode-icon-python-font-family: 'codicon';
    --vscode-icon-copilot-large-content: '\ec3a';
    --vscode-icon-copilot-large-font-family: 'codicon';
    --vscode-icon-copilot-warning-large-content: '\ec3b';
    --vscode-icon-copilot-warning-large-font-family: 'codicon';
    --vscode-icon-dialog-error-content: '\ea87';
    --vscode-icon-dialog-error-font-family: 'codicon';
    --vscode-icon-dialog-warning-content: '\ea6c';
    --vscode-icon-dialog-warning-font-family: 'codicon';
    --vscode-icon-dialog-info-content: '\ea74';
    --vscode-icon-dialog-info-font-family: 'codicon';
    --vscode-icon-dialog-close-content: '\ea76';
    --vscode-icon-dialog-close-font-family: 'codicon';
    --vscode-icon-tree-item-expanded-content: '\eab4';
    --vscode-icon-tree-item-expanded-font-family: 'codicon';
    --vscode-icon-tree-filter-on-type-on-content: '\eb83';
    --vscode-icon-tree-filter-on-type-on-font-family: 'codicon';
    --vscode-icon-tree-filter-on-type-off-content: '\eb85';
    --vscode-icon-tree-filter-on-type-off-font-family: 'codicon';
    --vscode-icon-tree-filter-clear-content: '\ea76';
    --vscode-icon-tree-filter-clear-font-family: 'codicon';
    --vscode-icon-tree-item-loading-content: '\eb19';
    --vscode-icon-tree-item-loading-font-family: 'codicon';
    --vscode-icon-menu-selection-content: '\eab2';
    --vscode-icon-menu-selection-font-family: 'codicon';
    --vscode-icon-menu-submenu-content: '\eab6';
    --vscode-icon-menu-submenu-font-family: 'codicon';
    --vscode-icon-menubar-more-content: '\ea7c';
    --vscode-icon-menubar-more-font-family: 'codicon';
    --vscode-icon-scrollbar-button-left-content: '\eb6f';
    --vscode-icon-scrollbar-button-left-font-family: 'codicon';
    --vscode-icon-scrollbar-button-right-content: '\eb70';
    --vscode-icon-scrollbar-button-right-font-family: 'codicon';
    --vscode-icon-scrollbar-button-up-content: '\eb71';
    --vscode-icon-scrollbar-button-up-font-family: 'codicon';
    --vscode-icon-scrollbar-button-down-content: '\eb6e';
    --vscode-icon-scrollbar-button-down-font-family: 'codicon';
    --vscode-icon-toolbar-more-content: '\ea7c';
    --vscode-icon-toolbar-more-font-family: 'codicon';
    --vscode-icon-quick-input-back-content: '\ea9b';
    --vscode-icon-quick-input-back-font-family: 'codicon';
    --vscode-icon-drop-down-button-content: '\eab4';
    --vscode-icon-drop-down-button-font-family: 'codicon';
    --vscode-icon-symbol-customcolor-content: '\eb5c';
    --vscode-icon-symbol-customcolor-font-family: 'codicon';
    --vscode-icon-workspace-unspecified-content: '\ebc3';
    --vscode-icon-workspace-unspecified-font-family: 'codicon';
    --vscode-icon-git-fetch-content: '\ec1d';
    --vscode-icon-git-fetch-font-family: 'codicon';
    --vscode-icon-lightbulb-sparkle-autofix-content: '\ec1f';
    --vscode-icon-lightbulb-sparkle-autofix-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-pending-content: '\ebd9';
    --vscode-icon-debug-breakpoint-pending-font-family: 'codicon';
    --vscode-icon-widget-close-content: '\ea76';
    --vscode-icon-widget-close-font-family: 'codicon';
    --vscode-icon-goto-previous-location-content: '\eaa1';
    --vscode-icon-goto-previous-location-font-family: 'codicon';
    --vscode-icon-goto-next-location-content: '\ea9a';
    --vscode-icon-goto-next-location-font-family: 'codicon';
    --vscode-icon-diff-review-insert-content: '\ea60';
    --vscode-icon-diff-review-insert-font-family: 'codicon';
    --vscode-icon-diff-review-remove-content: '\eb3b';
    --vscode-icon-diff-review-remove-font-family: 'codicon';
    --vscode-icon-diff-review-close-content: '\ea76';
    --vscode-icon-diff-review-close-font-family: 'codicon';
    --vscode-icon-diff-insert-content: '\ea60';
    --vscode-icon-diff-insert-font-family: 'codicon';
    --vscode-icon-diff-remove-content: '\eb3b';
    --vscode-icon-diff-remove-font-family: 'codicon';
    --vscode-icon-folding-expanded-content: '\eab4';
    --vscode-icon-folding-expanded-font-family: 'codicon';
    --vscode-icon-folding-collapsed-content: '\eab6';
    --vscode-icon-folding-collapsed-font-family: 'codicon';
    --vscode-icon-folding-manual-collapsed-content: '\eab6';
    --vscode-icon-folding-manual-collapsed-font-family: 'codicon';
    --vscode-icon-folding-manual-expanded-content: '\eab4';
    --vscode-icon-folding-manual-expanded-font-family: 'codicon';
    --vscode-icon-settings-sync-view-icon-content: '\ea77';
    --vscode-icon-settings-sync-view-icon-font-family: 'codicon';
    --vscode-icon-inline-suggestion-hints-next-content: '\eab6';
    --vscode-icon-inline-suggestion-hints-next-font-family: 'codicon';
    --vscode-icon-inline-suggestion-hints-previous-content: '\eab5';
    --vscode-icon-inline-suggestion-hints-previous-font-family: 'codicon';
    --vscode-icon-suggest-more-info-content: '\eab6';
    --vscode-icon-suggest-more-info-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-content: '\ea61';
    --vscode-icon-gutter-lightbulb-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-auto-fix-content: '\eb13';
    --vscode-icon-gutter-lightbulb-auto-fix-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-sparkle-content: '\ec1f';
    --vscode-icon-gutter-lightbulb-sparkle-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-aifix-auto-fix-content: '\ec1f';
    --vscode-icon-gutter-lightbulb-aifix-auto-fix-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-sparkle-filled-content: '\ec21';
    --vscode-icon-gutter-lightbulb-sparkle-filled-font-family: 'codicon';
    --vscode-icon-hover-increase-verbosity-content: '\ea60';
    --vscode-icon-hover-increase-verbosity-font-family: 'codicon';
    --vscode-icon-hover-decrease-verbosity-content: '\eb3b';
    --vscode-icon-hover-decrease-verbosity-font-family: 'codicon';
    --vscode-icon-find-collapsed-content: '\eab6';
    --vscode-icon-find-collapsed-font-family: 'codicon';
    --vscode-icon-find-expanded-content: '\eab4';
    --vscode-icon-find-expanded-font-family: 'codicon';
    --vscode-icon-find-selection-content: '\eb85';
    --vscode-icon-find-selection-font-family: 'codicon';
    --vscode-icon-find-replace-content: '\eb3d';
    --vscode-icon-find-replace-font-family: 'codicon';
    --vscode-icon-find-replace-all-content: '\eb3c';
    --vscode-icon-find-replace-all-font-family: 'codicon';
    --vscode-icon-find-previous-match-content: '\eaa1';
    --vscode-icon-find-previous-match-font-family: 'codicon';
    --vscode-icon-find-next-match-content: '\ea9a';
    --vscode-icon-find-next-match-font-family: 'codicon';
    --vscode-icon-marker-navigation-next-content: '\ea9a';
    --vscode-icon-marker-navigation-next-font-family: 'codicon';
    --vscode-icon-marker-navigation-previous-content: '\eaa1';
    --vscode-icon-marker-navigation-previous-font-family: 'codicon';
    --vscode-icon-parameter-hints-next-content: '\eab4';
    --vscode-icon-parameter-hints-next-font-family: 'codicon';
    --vscode-icon-parameter-hints-previous-content: '\eab7';
    --vscode-icon-parameter-hints-previous-font-family: 'codicon';
    --vscode-icon-extensions-warning-message-content: '\ea6c';
    --vscode-icon-extensions-warning-message-font-family: 'codicon';
    --vscode-icon-default-view-icon-content: '\eb7f';
    --vscode-icon-default-view-icon-font-family: 'codicon';
    --vscode-icon-view-pane-container-expanded-content: '\eab4';
    --vscode-icon-view-pane-container-expanded-font-family: 'codicon';
    --vscode-icon-view-pane-container-collapsed-content: '\eab6';
    --vscode-icon-view-pane-container-collapsed-font-family: 'codicon';
    --vscode-icon-breadcrumb-separator-content: '\eab6';
    --vscode-icon-breadcrumb-separator-font-family: 'codicon';
    --vscode-icon-chat-editor-label-icon-content: '\eac7';
    --vscode-icon-chat-editor-label-icon-font-family: 'codicon';
    --vscode-icon-multi-diff-editor-label-icon-content: '\ec23';
    --vscode-icon-multi-diff-editor-label-icon-font-family: 'codicon';
    --vscode-icon-review-comment-collapse-content: '\eab7';
    --vscode-icon-review-comment-collapse-font-family: 'codicon';
    --vscode-icon-comments-view-icon-content: '\eac7';
    --vscode-icon-comments-view-icon-font-family: 'codicon';
    --vscode-icon-auxiliarybar-right-layout-icon-content: '\ebf4';
    --vscode-icon-auxiliarybar-right-layout-icon-font-family: 'codicon';
    --vscode-icon-auxiliarybar-right-off-layout-icon-content: '\ec00';
    --vscode-icon-auxiliarybar-right-off-layout-icon-font-family: 'codicon';
    --vscode-icon-auxiliarybar-left-layout-icon-content: '\ebf3';
    --vscode-icon-auxiliarybar-left-layout-icon-font-family: 'codicon';
    --vscode-icon-auxiliarybar-left-off-layout-icon-content: '\ec02';
    --vscode-icon-auxiliarybar-left-off-layout-icon-font-family: 'codicon';
    --vscode-icon-panel-maximize-content: '\eab7';
    --vscode-icon-panel-maximize-font-family: 'codicon';
    --vscode-icon-panel-restore-content: '\eab4';
    --vscode-icon-panel-restore-font-family: 'codicon';
    --vscode-icon-panel-close-content: '\ea76';
    --vscode-icon-panel-close-font-family: 'codicon';
    --vscode-icon-panel-layout-icon-content: '\ebf2';
    --vscode-icon-panel-layout-icon-font-family: 'codicon';
    --vscode-icon-panel-layout-icon-off-content: '\ec01';
    --vscode-icon-panel-layout-icon-off-font-family: 'codicon';
    --vscode-icon-menuBar-content: '\ebf6';
    --vscode-icon-menuBar-font-family: 'codicon';
    --vscode-icon-activity-bar-left-content: '\ebec';
    --vscode-icon-activity-bar-left-font-family: 'codicon';
    --vscode-icon-activity-bar-right-content: '\ebed';
    --vscode-icon-activity-bar-right-font-family: 'codicon';
    --vscode-icon-panel-left-content: '\ebf3';
    --vscode-icon-panel-left-font-family: 'codicon';
    --vscode-icon-panel-left-off-content: '\ec02';
    --vscode-icon-panel-left-off-font-family: 'codicon';
    --vscode-icon-panel-right-content: '\ebf4';
    --vscode-icon-panel-right-font-family: 'codicon';
    --vscode-icon-panel-right-off-content: '\ec00';
    --vscode-icon-panel-right-off-font-family: 'codicon';
    --vscode-icon-panel-bottom-content: '\ebf2';
    --vscode-icon-panel-bottom-font-family: 'codicon';
    --vscode-icon-statusBar-content: '\ebf5';
    --vscode-icon-statusBar-font-family: 'codicon';
    --vscode-icon-panel-align-left-content: '\ebee';
    --vscode-icon-panel-align-left-font-family: 'codicon';
    --vscode-icon-panel-align-right-content: '\ebf1';
    --vscode-icon-panel-align-right-font-family: 'codicon';
    --vscode-icon-panel-align-center-content: '\ebef';
    --vscode-icon-panel-align-center-font-family: 'codicon';
    --vscode-icon-panel-align-justify-content: '\ebf0';
    --vscode-icon-panel-align-justify-font-family: 'codicon';
    --vscode-icon-fullscreen-content: '\eb4c';
    --vscode-icon-fullscreen-font-family: 'codicon';
    --vscode-icon-centerLayoutIcon-content: '\ebf7';
    --vscode-icon-centerLayoutIcon-font-family: 'codicon';
    --vscode-icon-zenMode-content: '\ebf8';
    --vscode-icon-zenMode-font-family: 'codicon';
    --vscode-icon-configure-layout-icon-content: '\ebeb';
    --vscode-icon-configure-layout-icon-font-family: 'codicon';
    --vscode-icon-settings-view-bar-icon-content: '\eb51';
    --vscode-icon-settings-view-bar-icon-font-family: 'codicon';
    --vscode-icon-accounts-view-bar-icon-content: '\eb99';
    --vscode-icon-accounts-view-bar-icon-font-family: 'codicon';
    color-scheme: dark;
'''

 sytle:-
'''
    tab-size: 4;
    font-variation-settings: normal;
    -webkit-tap-highlight-color: transparent;
    --banner-height: 0px;
    --vh100-offset: calc(var(--header-height) + var(--banner-height));
    --scale-factor: 0.7;
    --bg-color: #fcfafb;
    --accent-color: #f42c54;
    --text-accent: #c4064e;
    --border-color: #c9c8cf;
    --bdr-clr: #ffffff;
    --radius: 0.5rem;
    --background: 240 3% 6%;
    --muted: 0 0% 4%;
    --background-subtle: 240 3% 8%;
    --foreground: 0 0% 98%;
    --muted-foreground: 240 5% 64.9%;
    --card: 240 10% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 240 10% 3.9%;
    --popover-foreground: 0 0% 98%;
    --border: 240 3.7% 15.9%;
    --input: 240 3.7% 15.9%;
    --primary: 0 0% 98%;
    --primary-foreground: 240 5.9% 10%;
    --secondary: 240 3.7% 15.9%;
    --secondary-foreground: 0 0% 98%;
    --accent: 240 3.7% 15.9%;
    --accent-foreground: ;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 85.7% 97.3%;
    --warning: 35,100%,52%;
    --warning-foreground: 0 0% 9%;
    --ring: 240 3.7% 15.9%;
    --chart-1: 220 70% 50%;
    --chart-2: 160 60% 45%;
    --chart-3: 30 80% 55%;
    --chart-4: 280 65% 60%;
    --chart-5: 340 75% 55%;
    --sidebar-background: 240 5.9% 10%;
    --sidebar-foreground: 240 4.8% 95.9%;
    --sidebar-primary: 224.3 76.3% 48%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 240 3.7% 15.9%;
    --sidebar-accent-foreground: 240 4.8% 95.9%;
    --sidebar-border: 240 3.7% 15.9%;
    --sidebar-ring: 240 4.9% 83.9%;
    --quaint-background: 214 56% 20%;
    --quaint-background-subtle: 0,0%,100%,0.6;
    --quaint-foreground-subtle: 46 79% 87%;
    --starter-deepinfra: 234 35% 21%;
    --starter-fal: 190 29% 19%;
    --starter-groq: 7 20% 16%;
    --starter-neon: 182 41% 13%;
    --starter-supabase: 153 24% 18%;
    --starter-upstash: 161 26% 19%;
    --white: 0 0% 0%;
    --black: 0 0% 100%;
    --gray-100: 240 4.62% 12.75%;
    --gray-150: 240 4.62% 12.75%;
    --gray-200: 230 7.14% 16.47%;
    --gray-300: 240 5.2% 33.92%;
    --gray-400: 240 3.83% 46.08%;
    --gray-500: 240 5.03% 64.9%;
    --gray-600: 240 4.88% 83.92%;
    --gray-700: 0 0% 89.8%;
    --gray-800: 0 0% 98.04%;
    --gray-900: 0 0% 100%;
    --alpha-white-400: 0,0%,0%,0.12;
    --alpha-200: 0,0%,100%,0.08;
    --alpha-300: 0,0%,100%,0.1;
    --alpha-400: 0,0%,100%,0.12;
    --alpha-600: 0,0%,100%,0.18;
    --teal-100: 178.6 84.31% 10%;
    --teal-600: 173.41 80.39% 40%;
    --teal-700: 172.46 66.01% 50.39%;
    --teal-900: 168.39 83.78% 78.24%;
    --blue-100: 226.23 57.01% 20.98%;
    --blue-200: 229 70% 39%;
    --blue-600: 217.22 91.22% 59.8%;
    --blue-700: 213.12 93.9% 67.84%;
    --blue-800: 212 96% 78%;
    --blue-900: 213.33 96.92% 87.25%;
    --red-50: 3 71% 12%;
    --red-100: 0 75% 15%;
    --red-200: 0 63% 31%;
    --red-500: 0 72% 51%;
    --red-600: 0 84% 60%;
    --red-700: 0 91% 71%;
    --red-900: 0 96% 89%;
    --green-100: 144.88 80.39% 10%;
    --green-200: 143.81 61.17% 20.2%;
    --green-600: 142.09 70.56% 45.29%;
    --green-700: 141.89 69.16% 58.04%;
    --green-900: 141 78.95% 85.1%;
    --purple-100: 273.55 86.92% 20.98%;
    --purple-600: 270.74 91.01% 65.1%;
    --purple-700: 270 95.24% 75.29%;
    --purple-900: 268.57 100% 91.76%;
    --amber-50: 20.77 86.67% 11.76%;
    --amber-100: 20.91 91.67% 14.12%;
    --amber-200: 21.71 77.78% 26.47%;
    --amber-600: 37.69 92.13% 50.2%;
    --amber-700: 43.26 96.41% 56.27%;
    --amber-900: 48 96.64% 76.67%;
    --pink-700: 328.62 85.53% 70.2%;
    --sh-class: #00a7fd;
    --sh-identifier: #ffffff;
    --sh-sign: #9b9b9b;
    --sh-string: #00e7c1;
    --sh-keyword: #ff0078;
    --sh-comment: #a19595;
    --sh-jsxliterals: #ffff72;
    --caveats-toggle-false: #fff;
    --caveats-toggle-true: var(--ds-blue-700);
    --geist-space: 4px;
    --geist-space-2x: 8px;
    --geist-space-3x: 12px;
    --geist-space-4x: 16px;
    --geist-space-6x: 24px;
    --geist-space-8x: 32px;
    --geist-space-10x: 40px;
    --geist-space-16x: 64px;
    --geist-space-24x: 96px;
    --geist-space-32x: 128px;
    --geist-space-48x: 192px;
    --geist-space-64x: 256px;
    --geist-space-small: 32px;
    --geist-space-medium: 40px;
    --geist-space-large: 48px;
    --geist-space-gap: 24px;
    --geist-space-gap-half: 12px;
    --geist-space-gap-quarter: var(--geist-space-2x);
    --geist-gap: var(--geist-space-gap);
    --geist-gap-half: var(--geist-space-gap-half);
    --geist-gap-quarter: var(--geist-space-gap-quarter);
    --geist-gap-double: var(--geist-space-large);
    --geist-gap-section: var(--geist-space-small);
    --geist-space-negative: -4px;
    --geist-space-2x-negative: -8px;
    --geist-space-4x-negative: -16px;
    --geist-space-8x-negative: -32px;
    --geist-space-16x-negative: -64px;
    --geist-space-24x-negative: -96px;
    --geist-space-32x-negative: -128px;
    --geist-space-48x-negative: -192px;
    --geist-space-64x-negative: -256px;
    --geist-space-small-negative: -32px;
    --geist-space-medium-negative: -40px;
    --geist-space-large-negative: -48px;
    --geist-space-gap-negative: -24px;
    --geist-space-gap-half-negative: -12px;
    --geist-space-gap-quarter-negative: var(--geist-space-2x-negative);
    --geist-gap-negative: var(--geist-space-gap-negative);
    --geist-gap-half-negative: var(--geist-space-gap-half-negative);
    --geist-gap-quarter-negative: var(--geist-space-gap-quarter-negative);
    --geist-gap-double-negative: var(--geist-space-large-negative);
    --geist-page-margin: var(--geist-space-gap);
    --geist-page-width: 1200px;
    --geist-page-width-with-margin: calc(var(--geist-page-width) + calc(2 * var(--geist-page-margin)));
    --ds-page-width: 1400px;
    --ds-page-width-with-margin: calc(var(--ds-page-width) + calc(2 * var(--geist-page-margin)));
    --geist-radius: 5px;
    --geist-marketing-radius: 8px;
    --font-sans-fallback: "Inter",-apple-system,BlinkMacSystemFont,"Segoe UI","Roboto","Oxygen","Ubuntu","Cantarell","Fira Sans","Droid Sans","Helvetica Neue",sans-serif;
    --font-mono-fallback: "Roboto Mono",Menlo,Monaco,Lucida Console,Liberation Mono,DejaVu Sans Mono,Bitstream Vera Sans Mono,Courier New,monospace;
    --font-space-grotesk: Space Grotesk,var(--font-sans);
    --header-height: 64px;
    --header-zindex: 75;
    --header-sub-menu-height: 46px;
    --geist-form-large-font: 1rem;
    --geist-form-large-line-height: 1.5rem;
    --geist-form-large-height: var(--geist-space-large);
    --geist-form-small-font: 0.875rem;
    --geist-form-small-line-height: 0.875rem;
    --geist-form-small-height: var(--geist-space-small);
    --geist-form-font: 0.875rem;
    --geist-form-line-height: 1.25rem;
    --geist-form-height: var(--geist-space-medium);
    --ds-overlay-backdrop-color: var(--ds-background-200);
    --ds-overlay-backdrop-opacity: 0.8;
    --ds-motion-timing-swift: cubic-bezier(0.175,0.885,0.32,1.1);
    --ds-motion-overlay-scale: 0.96;
    --ds-motion-overlay-timing: var(--ds-motion-timing-swift);
    --ds-motion-overlay-duration: 300ms;
    --ds-motion-popover-timing: var(--ds-motion-timing-swift);
    --ds-motion-popover-duration: 200ms;
    --geist-success-lighter: #d3e5ff;
    --geist-success-light: #3291ff;
    --geist-success: #0070f3;
    --geist-success-dark: #0761d1;
    --geist-error-lighter: #f7d4d6;
    --geist-warning-lighter: #ffefcf;
    --geist-warning-light: #f7b955;
    --geist-warning: #f5a623;
    --geist-warning-dark: #ab570a;
    --geist-violet-lighter: #d8ccf1;
    --geist-violet-light: #8a63d2;
    --geist-violet: #7928ca;
    --geist-violet-dark: #4c2889;
    --geist-console-text-color-purple: #7928ca;
    --geist-cyan-lighter: #aaffec;
    --geist-cyan-light: #79ffe1;
    --geist-cyan: #50e3c2;
    --geist-cyan-dark: #29bc9b;
    --geist-highlight-purple: #f81ce5;
    --geist-highlight-magenta: #eb367f;
    --geist-highlight-pink: #ff0080;
    --geist-highlight-yellow: #fff500;
    --geist-selection: var(--ds-blue-800);
    --geist-selection-text-color: #fff;
    --wv-green: #0cce6b;
    --wv-orange: #ffa400;
    --wv-red: #ff4e42;
    --develop-start-gradient: #007cf0;
    --develop-end-gradient: #00dfd8;
    --develop-line-end: #019ae9;
    --develop-text: #0a72ef;
    --preview-start-gradient: #7928ca;
    --preview-end-gradient: #ff0080;
    --preview-line-end: #9a1fb8;
    --preview-text: #de1d8d;
    --ship-start-gradient: #ff4d4d;
    --ship-end-gradient: #f9cb28;
    --ship-line-end: #f9cb28;
    --ship-text: #ff5b4f;
    --geist-foreground: #fff;
    --geist-background: #000;
    --accents-8: #fafafa;
    --accents-7: #eaeaea;
    --accents-6: #999999;
    --accents-5: #888888;
    --accents-4: #666666;
    --accents-3: #444444;
    --accents-2: #333333;
    --accents-1: #111111;
    --geist-secondary-lighter: var(--accents-2);
    --geist-secondary-light: var(--accents-3);
    --geist-secondary: var(--accents-5);
    --geist-secondary-dark: var(--accents-7);
    --geist-link-color: var(--ds-blue-900);
    --geist-marketing-gray: var(--accents-1);
    --geist-code: var(--geist-foreground);
    --geist-error-light: #ff3333;
    --geist-error: #ff0000;
    --geist-error-dark: #e60000;
    --geist-text-gradient: linear-gradient(180deg,#ffffff,rgba(255,255,255,0.75));
    --dropdown-box-shadow: 0 0 0 1px var(--accents-2);
    --dropdown-triangle-stroke: #333;
    --scroller-start: rgba(0,0,0,1);
    --scroller-end: rgba(0,0,0,0);
    --header-border-bottom: 0 1px 0 0 rgba(255,255,255,0.1);
    --header-import-flow-background: rgba(17,17,17,0.8);
    --shadow-smallest: 0 0 0 1px var(--accents-2);
    --shadow-extra-small: 0 0 0 1px var(--accents-2);
    --shadow-small: 0 0 0 1px var(--accents-2);
    --shadow-medium: 0 0 0 1px var(--accents-2);
    --shadow-large: 0 0 0 1px var(--accents-2);
    --shadow-sticky: 0 0 0 1px var(--accents-2);
    --shadow-hover: 0 0 0 1px var(--geist-foreground);
    --geist-violet-background: #291d3a;
    --geist-violet-background-secondary: #211830;
    --geist-violet-background-tertiary: #211830;
    --geist-background-rgb: 0,0,0;
    --geist-foreground-rgb: 255,255,255;
    --geist-console-header: #0f0310;
    --geist-console-purple: #8a63d2;
    --geist-console-text-color-default: var(--geist-foreground);
    --geist-console-text-color-blue: #3291ff;
    --geist-console-text-color-pink: #eb367f;
    --next-icon-border: #fff;
    --ds-shadow-border: 0 0 0 1px rgba(255,255,255,0.145);
    --ds-shadow-small: 0px 1px 2px rgba(0,0,0,0.16);
    --ds-shadow-border-small: var(--ds-shadow-border),0px 1px 2px rgba(0,0,0,0.16);
    --ds-shadow-medium: 0px 2px 2px rgba(0,0,0,0.32),0px 8px 8px -8px rgba(0,0,0,0.16);
    --ds-shadow-border-medium: var(--ds-shadow-border),0px 2px 2px rgba(0,0,0,0.32),0px 8px 8px -8px rgba(0,0,0,0.16);
    --ds-shadow-large: 0px 2px 2px rgba(0,0,0,0.04),0px 8px 16px -4px rgba(0,0,0,0.04);
    --ds-shadow-border-large: var(--ds-shadow-border),0px 2px 2px rgba(0,0,0,0.04),0px 8px 16px -4px rgba(0,0,0,0.04);
    --ds-shadow-tooltip: var(--ds-shadow-border),0px 1px 1px rgba(0,0,0,0.02),0px 4px 8px rgba(0,0,0,0.04);
    --ds-shadow-menu: var(--ds-shadow-border),0px 1px 1px rgba(0,0,0,0.02),0px 4px 8px -4px rgba(0,0,0,0.04),0px 16px 24px -8px rgba(0,0,0,0.06);
    --ds-shadow-modal: var(--ds-shadow-border),0px 1px 1px rgba(0,0,0,0.02),0px 8px 16px -4px rgba(0,0,0,0.04),0px 24px 32px -8px rgba(0,0,0,0.06);
    --ds-shadow-fullscreen: var(--ds-shadow-border),0px 1px 1px rgba(0,0,0,0.02),0px 8px 16px -4px rgba(0,0,0,0.04),0px 24px 32px -8px rgba(0,0,0,0.06);
    --ds-focus-ring: 0 0 0 2px var(--ds-background-100),0 0 0 4px var(--ds-focus-color);
    --ds-contrast-fg: #ffffff;
    --vaul-overlay-background: 255,255,255;
    --vaul-overlay-background-start: rgba(0,0,0,0);
    --vaul-overlay-background-end: rgba(0,0,0,0.4);
    --ds-gray-100: hsla(var(--ds-gray-100-value),1);
    --ds-gray-200: hsla(var(--ds-gray-200-value),1);
    --ds-gray-300: hsla(var(--ds-gray-300-value),1);
    --ds-gray-400: hsla(var(--ds-gray-400-value),1);
    --ds-gray-500: hsla(var(--ds-gray-500-value),1);
    --ds-gray-600: hsla(var(--ds-gray-600-value),1);
    --ds-gray-700: hsla(var(--ds-gray-700-value),1);
    --ds-gray-800: hsla(var(--ds-gray-800-value),1);
    --ds-gray-900: hsla(var(--ds-gray-900-value),1);
    --ds-gray-1000: hsla(var(--ds-gray-1000-value),1);
    --ds-blue-100: hsla(var(--ds-blue-100-value),1);
    --ds-blue-200: hsla(var(--ds-blue-200-value),1);
    --ds-blue-300: hsla(var(--ds-blue-300-value),1);
    --ds-blue-400: hsla(var(--ds-blue-400-value),1);
    --ds-blue-500: hsla(var(--ds-blue-500-value),1);
    --ds-blue-600: hsla(var(--ds-blue-600-value),1);
    --ds-blue-700: hsla(var(--ds-blue-700-value),1);
    --ds-blue-800: hsla(var(--ds-blue-800-value),1);
    --ds-blue-900: hsla(var(--ds-blue-900-value),1);
    --ds-blue-1000: hsla(var(--ds-blue-1000-value),1);
    --ds-amber-100: hsla(var(--ds-amber-100-value),1);
    --ds-amber-200: hsla(var(--ds-amber-200-value),1);
    --ds-amber-300: hsla(var(--ds-amber-300-value),1);
    --ds-amber-400: hsla(var(--ds-amber-400-value),1);
    --ds-amber-500: hsla(var(--ds-amber-500-value),1);
    --ds-amber-600: hsla(var(--ds-amber-600-value),1);
    --ds-amber-700: hsla(var(--ds-amber-700-value),1);
    --ds-amber-800: hsla(var(--ds-amber-800-value),1);
    --ds-amber-900: hsla(var(--ds-amber-900-value),1);
    --ds-amber-1000: hsla(var(--ds-amber-1000-value),1);
    --ds-red-100: hsla(var(--ds-red-100-value),1);
    --ds-red-200: hsla(var(--ds-red-200-value),1);
    --ds-red-300: hsla(var(--ds-red-300-value),1);
    --ds-red-400: hsla(var(--ds-red-400-value),1);
    --ds-red-500: hsla(var(--ds-red-500-value),1);
    --ds-red-600: hsla(var(--ds-red-600-value),1);
    --ds-red-700: hsla(var(--ds-red-700-value),1);
    --ds-red-800: hsla(var(--ds-red-800-value),1);
    --ds-red-900: hsla(var(--ds-red-900-value),1);
    --ds-red-1000: hsla(var(--ds-red-1000-value),1);
    --ds-green-100: hsla(var(--ds-green-100-value),1);
    --ds-green-200: hsla(var(--ds-green-200-value),1);
    --ds-green-300: hsla(var(--ds-green-300-value),1);
    --ds-green-400: hsla(var(--ds-green-400-value),1);
    --ds-green-500: hsla(var(--ds-green-500-value),1);
    --ds-green-600: hsla(var(--ds-green-600-value),1);
    --ds-green-700: hsla(var(--ds-green-700-value),1);
    --ds-green-800: hsla(var(--ds-green-800-value),1);
    --ds-green-900: hsla(var(--ds-green-900-value),1);
    --ds-green-1000: hsla(var(--ds-green-1000-value),1);
    --ds-teal-100: hsla(var(--ds-teal-100-value),1);
    --ds-teal-200: hsla(var(--ds-teal-200-value),1);
    --ds-teal-300: hsla(var(--ds-teal-300-value),1);
    --ds-teal-400: hsla(var(--ds-teal-400-value),1);
    --ds-teal-500: hsla(var(--ds-teal-500-value),1);
    --ds-teal-600: hsla(var(--ds-teal-600-value),1);
    --ds-teal-700: hsla(var(--ds-teal-700-value),1);
    --ds-teal-800: hsla(var(--ds-teal-800-value),1);
    --ds-teal-900: hsla(var(--ds-teal-900-value),1);
    --ds-teal-1000: hsla(var(--ds-teal-1000-value),1);
    --ds-purple-100: hsla(var(--ds-purple-100-value),1);
    --ds-purple-200: hsla(var(--ds-purple-200-value),1);
    --ds-purple-300: hsla(var(--ds-purple-300-value),1);
    --ds-purple-400: hsla(var(--ds-purple-400-value),1);
    --ds-purple-500: hsla(var(--ds-purple-500-value),1);
    --ds-purple-600: hsla(var(--ds-purple-600-value),1);
    --ds-purple-700: hsla(var(--ds-purple-700-value),1);
    --ds-purple-800: hsla(var(--ds-purple-800-value),1);
    --ds-purple-900: hsla(var(--ds-purple-900-value),1);
    --ds-purple-1000: hsla(var(--ds-purple-1000-value),1);
    --ds-pink-100: hsla(var(--ds-pink-100-value),1);
    --ds-pink-200: hsla(var(--ds-pink-200-value),1);
    --ds-pink-300: hsla(var(--ds-pink-300-value),1);
    --ds-pink-400: hsla(var(--ds-pink-400-value),1);
    --ds-pink-500: hsla(var(--ds-pink-500-value),1);
    --ds-pink-600: hsla(var(--ds-pink-600-value),1);
    --ds-pink-700: hsla(var(--ds-pink-700-value),1);
    --ds-pink-800: hsla(var(--ds-pink-800-value),1);
    --ds-pink-900: hsla(var(--ds-pink-900-value),1);
    --ds-pink-1000: hsla(var(--ds-pink-1000-value),1);
    --ds-background-100: hsla(var(--ds-background-100-value),1);
    --ds-background-200: hsla(var(--ds-background-200-value),1);
    --ds-gray-100-value: 0,0%,10%;
    --ds-gray-200-value: 0,0%,12%;
    --ds-gray-300-value: 0,0%,16%;
    --ds-gray-400-value: 0,0%,18%;
    --ds-gray-500-value: 0,0%,27%;
    --ds-gray-600-value: 0,0%,53%;
    --ds-gray-700-value: 0,0%,56%;
    --ds-gray-800-value: 0,0%,49%;
    --ds-gray-900-value: 0,0%,63%;
    --ds-gray-1000-value: 0,0%,93%;
    --ds-blue-100-value: 216,50%,12%;
    --ds-blue-200-value: 214,59%,15%;
    --ds-blue-300-value: 213,71%,20%;
    --ds-blue-400-value: 212,78%,23%;
    --ds-blue-500-value: 211,86%,27%;
    --ds-blue-600-value: 206,100%,50%;
    --ds-blue-700-value: 212,100%,48%;
    --ds-blue-800-value: 212,100%,41%;
    --ds-blue-900-value: 210,100%,66%;
    --ds-blue-1000-value: 206,100%,96%;
    --ds-red-100-value: 357,37%,12%;
    --ds-red-200-value: 357,46%,16%;
    --ds-red-300-value: 356,54%,22%;
    --ds-red-400-value: 357,55%,26%;
    --ds-red-500-value: 357,60%,32%;
    --ds-red-600-value: 358,75%,59%;
    --ds-red-700-value: 358,75%,59%;
    --ds-red-800-value: 358,69%,52%;
    --ds-red-900-value: 358,100%,69%;
    --ds-red-1000-value: 353,90%,96%;
    --ds-amber-100-value: 35,100%,8%;
    --ds-amber-200-value: 32,100%,10%;
    --ds-amber-300-value: 33,100%,15%;
    --ds-amber-400-value: 35,100%,17%;
    --ds-amber-500-value: 35,91%,22%;
    --ds-amber-600-value: 39,85%,49%;
    --ds-amber-700-value: 39,100%,57%;
    --ds-amber-800-value: 35,100%,52%;
    --ds-amber-900-value: 39,90%,50%;
    --ds-amber-1000-value: 40,94%,93%;
    --ds-green-100-value: 136,50%,9%;
    --ds-green-200-value: 137,50%,12%;
    --ds-green-300-value: 136,50%,14%;
    --ds-green-400-value: 135,70%,16%;
    --ds-green-500-value: 135,70%,23%;
    --ds-green-600-value: 135,70%,34%;
    --ds-green-700-value: 131,41%,46%;
    --ds-green-800-value: 132,43%,39%;
    --ds-green-900-value: 131,43%,57%;
    --ds-green-1000-value: 136,73%,94%;
    --ds-teal-100-value: 169,78%,7%;
    --ds-teal-200-value: 170,74%,9%;
    --ds-teal-300-value: 171,75%,13%;
    --ds-teal-400-value: 171,85%,13%;
    --ds-teal-500-value: 172,85%,20%;
    --ds-teal-600-value: 172,85%,32%;
    --ds-teal-700-value: 173,80%,36%;
    --ds-teal-800-value: 173,83%,30%;
    --ds-teal-900-value: 174,90%,41%;
    --ds-teal-1000-value: 166,71%,93%;
    --ds-purple-100-value: 283,30%,12%;
    --ds-purple-200-value: 281,38%,16%;
    --ds-purple-300-value: 279,44%,23%;
    --ds-purple-400-value: 277,46%,28%;
    --ds-purple-500-value: 274,49%,35%;
    --ds-purple-600-value: 272,51%,54%;
    --ds-purple-700-value: 272,51%,54%;
    --ds-purple-800-value: 272,47%,45%;
    --ds-purple-900-value: 275,80%,71%;
    --ds-purple-1000-value: 281,73%,96%;
    --ds-pink-100-value: 335,32%,12%;
    --ds-pink-200-value: 335,43%,16%;
    --ds-pink-300-value: 335,47%,21%;
    --ds-pink-400-value: 335,51%,22%;
    --ds-pink-500-value: 335,57%,27%;
    --ds-pink-600-value: 336,75%,40%;
    --ds-pink-700-value: 336,80%,58%;
    --ds-pink-800-value: 336,74%,51%;
    --ds-pink-900-value: 341,90%,67%;
    --ds-pink-1000-value: 333,90%,96%;
    --ds-gray-alpha-100: rgba(255,255,255,0.06);
    --ds-gray-alpha-200: hsla(0,0%,100%,0.09);
    --ds-gray-alpha-300: hsla(0,0%,100%,0.13);
    --ds-gray-alpha-400: hsla(0,0%,100%,0.14);
    --ds-gray-alpha-500: hsla(0,0%,100%,0.24);
    --ds-gray-alpha-600: hsla(0,0%,100%,0.51);
    --ds-gray-alpha-700: hsla(0,0%,100%,0.54);
    --ds-gray-alpha-800: hsla(0,0%,100%,0.47);
    --ds-gray-alpha-900: hsla(0,0%,100%,0.61);
    --ds-gray-alpha-1000: hsla(0,0%,100%,0.92);
    --ds-background-100-value: 0,0%,4%;
    --ds-background-200-value: 0,0%,0%;
    --ds-focus-border: 0 0 0 1px var(--ds-gray-alpha-600),0px 0px 0px 4px rgba(255,255,255,0.24);
    --ds-focus-color: var(--ds-blue-900);
    --ds-shadow-border-inset: inset 0 0 0 1px rgba(255,255,255,0.1);
    --vscode-sash-size: 4px;
    --vscode-sash-hover-size: 4px;
    --vscode-icon-add-content: '\ea60';
    --vscode-icon-add-font-family: 'codicon';
    --vscode-icon-plus-content: '\ea60';
    --vscode-icon-plus-font-family: 'codicon';
    --vscode-icon-gist-new-content: '\ea60';
    --vscode-icon-gist-new-font-family: 'codicon';
    --vscode-icon-repo-create-content: '\ea60';
    --vscode-icon-repo-create-font-family: 'codicon';
    --vscode-icon-lightbulb-content: '\ea61';
    --vscode-icon-lightbulb-font-family: 'codicon';
    --vscode-icon-light-bulb-content: '\ea61';
    --vscode-icon-light-bulb-font-family: 'codicon';
    --vscode-icon-repo-content: '\ea62';
    --vscode-icon-repo-font-family: 'codicon';
    --vscode-icon-repo-delete-content: '\ea62';
    --vscode-icon-repo-delete-font-family: 'codicon';
    --vscode-icon-gist-fork-content: '\ea63';
    --vscode-icon-gist-fork-font-family: 'codicon';
    --vscode-icon-repo-forked-content: '\ea63';
    --vscode-icon-repo-forked-font-family: 'codicon';
    --vscode-icon-git-pull-request-content: '\ea64';
    --vscode-icon-git-pull-request-font-family: 'codicon';
    --vscode-icon-git-pull-request-abandoned-content: '\ea64';
    --vscode-icon-git-pull-request-abandoned-font-family: 'codicon';
    --vscode-icon-record-keys-content: '\ea65';
    --vscode-icon-record-keys-font-family: 'codicon';
    --vscode-icon-keyboard-content: '\ea65';
    --vscode-icon-keyboard-font-family: 'codicon';
    --vscode-icon-tag-content: '\ea66';
    --vscode-icon-tag-font-family: 'codicon';
    --vscode-icon-git-pull-request-label-content: '\ea66';
    --vscode-icon-git-pull-request-label-font-family: 'codicon';
    --vscode-icon-tag-add-content: '\ea66';
    --vscode-icon-tag-add-font-family: 'codicon';
    --vscode-icon-tag-remove-content: '\ea66';
    --vscode-icon-tag-remove-font-family: 'codicon';
    --vscode-icon-person-content: '\ea67';
    --vscode-icon-person-font-family: 'codicon';
    --vscode-icon-person-follow-content: '\ea67';
    --vscode-icon-person-follow-font-family: 'codicon';
    --vscode-icon-person-outline-content: '\ea67';
    --vscode-icon-person-outline-font-family: 'codicon';
    --vscode-icon-person-filled-content: '\ea67';
    --vscode-icon-person-filled-font-family: 'codicon';
    --vscode-icon-git-branch-content: '\ea68';
    --vscode-icon-git-branch-font-family: 'codicon';
    --vscode-icon-git-branch-create-content: '\ea68';
    --vscode-icon-git-branch-create-font-family: 'codicon';
    --vscode-icon-git-branch-delete-content: '\ea68';
    --vscode-icon-git-branch-delete-font-family: 'codicon';
    --vscode-icon-source-control-content: '\ea68';
    --vscode-icon-source-control-font-family: 'codicon';
    --vscode-icon-mirror-content: '\ea69';
    --vscode-icon-mirror-font-family: 'codicon';
    --vscode-icon-mirror-public-content: '\ea69';
    --vscode-icon-mirror-public-font-family: 'codicon';
    --vscode-icon-star-content: '\ea6a';
    --vscode-icon-star-font-family: 'codicon';
    --vscode-icon-star-add-content: '\ea6a';
    --vscode-icon-star-add-font-family: 'codicon';
    --vscode-icon-star-delete-content: '\ea6a';
    --vscode-icon-star-delete-font-family: 'codicon';
    --vscode-icon-star-empty-content: '\ea6a';
    --vscode-icon-star-empty-font-family: 'codicon';
    --vscode-icon-comment-content: '\ea6b';
    --vscode-icon-comment-font-family: 'codicon';
    --vscode-icon-comment-add-content: '\ea6b';
    --vscode-icon-comment-add-font-family: 'codicon';
    --vscode-icon-alert-content: '\ea6c';
    --vscode-icon-alert-font-family: 'codicon';
    --vscode-icon-warning-content: '\ea6c';
    --vscode-icon-warning-font-family: 'codicon';
    --vscode-icon-search-content: '\ea6d';
    --vscode-icon-search-font-family: 'codicon';
    --vscode-icon-search-save-content: '\ea6d';
    --vscode-icon-search-save-font-family: 'codicon';
    --vscode-icon-log-out-content: '\ea6e';
    --vscode-icon-log-out-font-family: 'codicon';
    --vscode-icon-sign-out-content: '\ea6e';
    --vscode-icon-sign-out-font-family: 'codicon';
    --vscode-icon-log-in-content: '\ea6f';
    --vscode-icon-log-in-font-family: 'codicon';
    --vscode-icon-sign-in-content: '\ea6f';
    --vscode-icon-sign-in-font-family: 'codicon';
    --vscode-icon-eye-content: '\ea70';
    --vscode-icon-eye-font-family: 'codicon';
    --vscode-icon-eye-unwatch-content: '\ea70';
    --vscode-icon-eye-unwatch-font-family: 'codicon';
    --vscode-icon-eye-watch-content: '\ea70';
    --vscode-icon-eye-watch-font-family: 'codicon';
    --vscode-icon-circle-filled-content: '\ea71';
    --vscode-icon-circle-filled-font-family: 'codicon';
    --vscode-icon-primitive-dot-content: '\ea71';
    --vscode-icon-primitive-dot-font-family: 'codicon';
    --vscode-icon-close-dirty-content: '\ea71';
    --vscode-icon-close-dirty-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-content: '\ea71';
    --vscode-icon-debug-breakpoint-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-disabled-content: '\ea71';
    --vscode-icon-debug-breakpoint-disabled-font-family: 'codicon';
    --vscode-icon-debug-hint-content: '\ea71';
    --vscode-icon-debug-hint-font-family: 'codicon';
    --vscode-icon-terminal-decoration-success-content: '\ea71';
    --vscode-icon-terminal-decoration-success-font-family: 'codicon';
    --vscode-icon-primitive-square-content: '\ea72';
    --vscode-icon-primitive-square-font-family: 'codicon';
    --vscode-icon-edit-content: '\ea73';
    --vscode-icon-edit-font-family: 'codicon';
    --vscode-icon-pencil-content: '\ea73';
    --vscode-icon-pencil-font-family: 'codicon';
    --vscode-icon-info-content: '\ea74';
    --vscode-icon-info-font-family: 'codicon';
    --vscode-icon-issue-opened-content: '\ea74';
    --vscode-icon-issue-opened-font-family: 'codicon';
    --vscode-icon-gist-private-content: '\ea75';
    --vscode-icon-gist-private-font-family: 'codicon';
    --vscode-icon-git-fork-private-content: '\ea75';
    --vscode-icon-git-fork-private-font-family: 'codicon';
    --vscode-icon-lock-content: '\ea75';
    --vscode-icon-lock-font-family: 'codicon';
    --vscode-icon-mirror-private-content: '\ea75';
    --vscode-icon-mirror-private-font-family: 'codicon';
    --vscode-icon-close-content: '\ea76';
    --vscode-icon-close-font-family: 'codicon';
    --vscode-icon-remove-close-content: '\ea76';
    --vscode-icon-remove-close-font-family: 'codicon';
    --vscode-icon-x-content: '\ea76';
    --vscode-icon-x-font-family: 'codicon';
    --vscode-icon-repo-sync-content: '\ea77';
    --vscode-icon-repo-sync-font-family: 'codicon';
    --vscode-icon-sync-content: '\ea77';
    --vscode-icon-sync-font-family: 'codicon';
    --vscode-icon-clone-content: '\ea78';
    --vscode-icon-clone-font-family: 'codicon';
    --vscode-icon-desktop-download-content: '\ea78';
    --vscode-icon-desktop-download-font-family: 'codicon';
    --vscode-icon-beaker-content: '\ea79';
    --vscode-icon-beaker-font-family: 'codicon';
    --vscode-icon-microscope-content: '\ea79';
    --vscode-icon-microscope-font-family: 'codicon';
    --vscode-icon-vm-content: '\ea7a';
    --vscode-icon-vm-font-family: 'codicon';
    --vscode-icon-device-desktop-content: '\ea7a';
    --vscode-icon-device-desktop-font-family: 'codicon';
    --vscode-icon-file-content: '\ea7b';
    --vscode-icon-file-font-family: 'codicon';
    --vscode-icon-file-text-content: '\ea7b';
    --vscode-icon-file-text-font-family: 'codicon';
    --vscode-icon-more-content: '\ea7c';
    --vscode-icon-more-font-family: 'codicon';
    --vscode-icon-ellipsis-content: '\ea7c';
    --vscode-icon-ellipsis-font-family: 'codicon';
    --vscode-icon-kebab-horizontal-content: '\ea7c';
    --vscode-icon-kebab-horizontal-font-family: 'codicon';
    --vscode-icon-mail-reply-content: '\ea7d';
    --vscode-icon-mail-reply-font-family: 'codicon';
    --vscode-icon-reply-content: '\ea7d';
    --vscode-icon-reply-font-family: 'codicon';
    --vscode-icon-organization-content: '\ea7e';
    --vscode-icon-organization-font-family: 'codicon';
    --vscode-icon-organization-filled-content: '\ea7e';
    --vscode-icon-organization-filled-font-family: 'codicon';
    --vscode-icon-organization-outline-content: '\ea7e';
    --vscode-icon-organization-outline-font-family: 'codicon';
    --vscode-icon-new-file-content: '\ea7f';
    --vscode-icon-new-file-font-family: 'codicon';
    --vscode-icon-file-add-content: '\ea7f';
    --vscode-icon-file-add-font-family: 'codicon';
    --vscode-icon-new-folder-content: '\ea80';
    --vscode-icon-new-folder-font-family: 'codicon';
    --vscode-icon-file-directory-create-content: '\ea80';
    --vscode-icon-file-directory-create-font-family: 'codicon';
    --vscode-icon-trash-content: '\ea81';
    --vscode-icon-trash-font-family: 'codicon';
    --vscode-icon-trashcan-content: '\ea81';
    --vscode-icon-trashcan-font-family: 'codicon';
    --vscode-icon-history-content: '\ea82';
    --vscode-icon-history-font-family: 'codicon';
    --vscode-icon-clock-content: '\ea82';
    --vscode-icon-clock-font-family: 'codicon';
    --vscode-icon-folder-content: '\ea83';
    --vscode-icon-folder-font-family: 'codicon';
    --vscode-icon-file-directory-content: '\ea83';
    --vscode-icon-file-directory-font-family: 'codicon';
    --vscode-icon-symbol-folder-content: '\ea83';
    --vscode-icon-symbol-folder-font-family: 'codicon';
    --vscode-icon-logo-github-content: '\ea84';
    --vscode-icon-logo-github-font-family: 'codicon';
    --vscode-icon-mark-github-content: '\ea84';
    --vscode-icon-mark-github-font-family: 'codicon';
    --vscode-icon-github-content: '\ea84';
    --vscode-icon-github-font-family: 'codicon';
    --vscode-icon-terminal-content: '\ea85';
    --vscode-icon-terminal-font-family: 'codicon';
    --vscode-icon-console-content: '\ea85';
    --vscode-icon-console-font-family: 'codicon';
    --vscode-icon-repl-content: '\ea85';
    --vscode-icon-repl-font-family: 'codicon';
    --vscode-icon-zap-content: '\ea86';
    --vscode-icon-zap-font-family: 'codicon';
    --vscode-icon-symbol-event-content: '\ea86';
    --vscode-icon-symbol-event-font-family: 'codicon';
    --vscode-icon-error-content: '\ea87';
    --vscode-icon-error-font-family: 'codicon';
    --vscode-icon-stop-content: '\ea87';
    --vscode-icon-stop-font-family: 'codicon';
    --vscode-icon-variable-content: '\ea88';
    --vscode-icon-variable-font-family: 'codicon';
    --vscode-icon-symbol-variable-content: '\ea88';
    --vscode-icon-symbol-variable-font-family: 'codicon';
    --vscode-icon-array-content: '\ea8a';
    --vscode-icon-array-font-family: 'codicon';
    --vscode-icon-symbol-array-content: '\ea8a';
    --vscode-icon-symbol-array-font-family: 'codicon';
    --vscode-icon-symbol-module-content: '\ea8b';
    --vscode-icon-symbol-module-font-family: 'codicon';
    --vscode-icon-symbol-package-content: '\ea8b';
    --vscode-icon-symbol-package-font-family: 'codicon';
    --vscode-icon-symbol-namespace-content: '\ea8b';
    --vscode-icon-symbol-namespace-font-family: 'codicon';
    --vscode-icon-symbol-object-content: '\ea8b';
    --vscode-icon-symbol-object-font-family: 'codicon';
    --vscode-icon-symbol-method-content: '\ea8c';
    --vscode-icon-symbol-method-font-family: 'codicon';
    --vscode-icon-symbol-function-content: '\ea8c';
    --vscode-icon-symbol-function-font-family: 'codicon';
    --vscode-icon-symbol-constructor-content: '\ea8c';
    --vscode-icon-symbol-constructor-font-family: 'codicon';
    --vscode-icon-symbol-boolean-content: '\ea8f';
    --vscode-icon-symbol-boolean-font-family: 'codicon';
    --vscode-icon-symbol-null-content: '\ea8f';
    --vscode-icon-symbol-null-font-family: 'codicon';
    --vscode-icon-symbol-numeric-content: '\ea90';
    --vscode-icon-symbol-numeric-font-family: 'codicon';
    --vscode-icon-symbol-number-content: '\ea90';
    --vscode-icon-symbol-number-font-family: 'codicon';
    --vscode-icon-symbol-structure-content: '\ea91';
    --vscode-icon-symbol-structure-font-family: 'codicon';
    --vscode-icon-symbol-struct-content: '\ea91';
    --vscode-icon-symbol-struct-font-family: 'codicon';
    --vscode-icon-symbol-parameter-content: '\ea92';
    --vscode-icon-symbol-parameter-font-family: 'codicon';
    --vscode-icon-symbol-type-parameter-content: '\ea92';
    --vscode-icon-symbol-type-parameter-font-family: 'codicon';
    --vscode-icon-symbol-key-content: '\ea93';
    --vscode-icon-symbol-key-font-family: 'codicon';
    --vscode-icon-symbol-text-content: '\ea93';
    --vscode-icon-symbol-text-font-family: 'codicon';
    --vscode-icon-symbol-reference-content: '\ea94';
    --vscode-icon-symbol-reference-font-family: 'codicon';
    --vscode-icon-go-to-file-content: '\ea94';
    --vscode-icon-go-to-file-font-family: 'codicon';
    --vscode-icon-symbol-enum-content: '\ea95';
    --vscode-icon-symbol-enum-font-family: 'codicon';
    --vscode-icon-symbol-value-content: '\ea95';
    --vscode-icon-symbol-value-font-family: 'codicon';
    --vscode-icon-symbol-ruler-content: '\ea96';
    --vscode-icon-symbol-ruler-font-family: 'codicon';
    --vscode-icon-symbol-unit-content: '\ea96';
    --vscode-icon-symbol-unit-font-family: 'codicon';
    --vscode-icon-activate-breakpoints-content: '\ea97';
    --vscode-icon-activate-breakpoints-font-family: 'codicon';
    --vscode-icon-archive-content: '\ea98';
    --vscode-icon-archive-font-family: 'codicon';
    --vscode-icon-arrow-both-content: '\ea99';
    --vscode-icon-arrow-both-font-family: 'codicon';
    --vscode-icon-arrow-down-content: '\ea9a';
    --vscode-icon-arrow-down-font-family: 'codicon';
    --vscode-icon-arrow-left-content: '\ea9b';
    --vscode-icon-arrow-left-font-family: 'codicon';
    --vscode-icon-arrow-right-content: '\ea9c';
    --vscode-icon-arrow-right-font-family: 'codicon';
    --vscode-icon-arrow-small-down-content: '\ea9d';
    --vscode-icon-arrow-small-down-font-family: 'codicon';
    --vscode-icon-arrow-small-left-content: '\ea9e';
    --vscode-icon-arrow-small-left-font-family: 'codicon';
    --vscode-icon-arrow-small-right-content: '\ea9f';
    --vscode-icon-arrow-small-right-font-family: 'codicon';
    --vscode-icon-arrow-small-up-content: '\eaa0';
    --vscode-icon-arrow-small-up-font-family: 'codicon';
    --vscode-icon-arrow-up-content: '\eaa1';
    --vscode-icon-arrow-up-font-family: 'codicon';
    --vscode-icon-bell-content: '\eaa2';
    --vscode-icon-bell-font-family: 'codicon';
    --vscode-icon-bold-content: '\eaa3';
    --vscode-icon-bold-font-family: 'codicon';
    --vscode-icon-book-content: '\eaa4';
    --vscode-icon-book-font-family: 'codicon';
    --vscode-icon-bookmark-content: '\eaa5';
    --vscode-icon-bookmark-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-conditional-unverified-content: '\eaa6';
    --vscode-icon-debug-breakpoint-conditional-unverified-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-conditional-content: '\eaa7';
    --vscode-icon-debug-breakpoint-conditional-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-conditional-disabled-content: '\eaa7';
    --vscode-icon-debug-breakpoint-conditional-disabled-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-data-unverified-content: '\eaa8';
    --vscode-icon-debug-breakpoint-data-unverified-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-data-content: '\eaa9';
    --vscode-icon-debug-breakpoint-data-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-data-disabled-content: '\eaa9';
    --vscode-icon-debug-breakpoint-data-disabled-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-log-unverified-content: '\eaaa';
    --vscode-icon-debug-breakpoint-log-unverified-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-log-content: '\eaab';
    --vscode-icon-debug-breakpoint-log-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-log-disabled-content: '\eaab';
    --vscode-icon-debug-breakpoint-log-disabled-font-family: 'codicon';
    --vscode-icon-briefcase-content: '\eaac';
    --vscode-icon-briefcase-font-family: 'codicon';
    --vscode-icon-broadcast-content: '\eaad';
    --vscode-icon-broadcast-font-family: 'codicon';
    --vscode-icon-browser-content: '\eaae';
    --vscode-icon-browser-font-family: 'codicon';
    --vscode-icon-bug-content: '\eaaf';
    --vscode-icon-bug-font-family: 'codicon';
    --vscode-icon-calendar-content: '\eab0';
    --vscode-icon-calendar-font-family: 'codicon';
    --vscode-icon-case-sensitive-content: '\eab1';
    --vscode-icon-case-sensitive-font-family: 'codicon';
    --vscode-icon-check-content: '\eab2';
    --vscode-icon-check-font-family: 'codicon';
    --vscode-icon-checklist-content: '\eab3';
    --vscode-icon-checklist-font-family: 'codicon';
    --vscode-icon-chevron-down-content: '\eab4';
    --vscode-icon-chevron-down-font-family: 'codicon';
    --vscode-icon-chevron-left-content: '\eab5';
    --vscode-icon-chevron-left-font-family: 'codicon';
    --vscode-icon-chevron-right-content: '\eab6';
    --vscode-icon-chevron-right-font-family: 'codicon';
    --vscode-icon-chevron-up-content: '\eab7';
    --vscode-icon-chevron-up-font-family: 'codicon';
    --vscode-icon-chrome-close-content: '\eab8';
    --vscode-icon-chrome-close-font-family: 'codicon';
    --vscode-icon-chrome-maximize-content: '\eab9';
    --vscode-icon-chrome-maximize-font-family: 'codicon';
    --vscode-icon-chrome-minimize-content: '\eaba';
    --vscode-icon-chrome-minimize-font-family: 'codicon';
    --vscode-icon-chrome-restore-content: '\eabb';
    --vscode-icon-chrome-restore-font-family: 'codicon';
    --vscode-icon-circle-outline-content: '\eabc';
    --vscode-icon-circle-outline-font-family: 'codicon';
    --vscode-icon-circle-content: '\eabc';
    --vscode-icon-circle-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-unverified-content: '\eabc';
    --vscode-icon-debug-breakpoint-unverified-font-family: 'codicon';
    --vscode-icon-terminal-decoration-incomplete-content: '\eabc';
    --vscode-icon-terminal-decoration-incomplete-font-family: 'codicon';
    --vscode-icon-circle-slash-content: '\eabd';
    --vscode-icon-circle-slash-font-family: 'codicon';
    --vscode-icon-circuit-board-content: '\eabe';
    --vscode-icon-circuit-board-font-family: 'codicon';
    --vscode-icon-clear-all-content: '\eabf';
    --vscode-icon-clear-all-font-family: 'codicon';
    --vscode-icon-clippy-content: '\eac0';
    --vscode-icon-clippy-font-family: 'codicon';
    --vscode-icon-close-all-content: '\eac1';
    --vscode-icon-close-all-font-family: 'codicon';
    --vscode-icon-cloud-download-content: '\eac2';
    --vscode-icon-cloud-download-font-family: 'codicon';
    --vscode-icon-cloud-upload-content: '\eac3';
    --vscode-icon-cloud-upload-font-family: 'codicon';
    --vscode-icon-code-content: '\eac4';
    --vscode-icon-code-font-family: 'codicon';
    --vscode-icon-collapse-all-content: '\eac5';
    --vscode-icon-collapse-all-font-family: 'codicon';
    --vscode-icon-color-mode-content: '\eac6';
    --vscode-icon-color-mode-font-family: 'codicon';
    --vscode-icon-comment-discussion-content: '\eac7';
    --vscode-icon-comment-discussion-font-family: 'codicon';
    --vscode-icon-credit-card-content: '\eac9';
    --vscode-icon-credit-card-font-family: 'codicon';
    --vscode-icon-dash-content: '\eacc';
    --vscode-icon-dash-font-family: 'codicon';
    --vscode-icon-dashboard-content: '\eacd';
    --vscode-icon-dashboard-font-family: 'codicon';
    --vscode-icon-database-content: '\eace';
    --vscode-icon-database-font-family: 'codicon';
    --vscode-icon-debug-continue-content: '\eacf';
    --vscode-icon-debug-continue-font-family: 'codicon';
    --vscode-icon-debug-disconnect-content: '\ead0';
    --vscode-icon-debug-disconnect-font-family: 'codicon';
    --vscode-icon-debug-pause-content: '\ead1';
    --vscode-icon-debug-pause-font-family: 'codicon';
    --vscode-icon-debug-restart-content: '\ead2';
    --vscode-icon-debug-restart-font-family: 'codicon';
    --vscode-icon-debug-start-content: '\ead3';
    --vscode-icon-debug-start-font-family: 'codicon';
    --vscode-icon-debug-step-into-content: '\ead4';
    --vscode-icon-debug-step-into-font-family: 'codicon';
    --vscode-icon-debug-step-out-content: '\ead5';
    --vscode-icon-debug-step-out-font-family: 'codicon';
    --vscode-icon-debug-step-over-content: '\ead6';
    --vscode-icon-debug-step-over-font-family: 'codicon';
    --vscode-icon-debug-stop-content: '\ead7';
    --vscode-icon-debug-stop-font-family: 'codicon';
    --vscode-icon-debug-content: '\ead8';
    --vscode-icon-debug-font-family: 'codicon';
    --vscode-icon-device-camera-video-content: '\ead9';
    --vscode-icon-device-camera-video-font-family: 'codicon';
    --vscode-icon-device-camera-content: '\eada';
    --vscode-icon-device-camera-font-family: 'codicon';
    --vscode-icon-device-mobile-content: '\eadb';
    --vscode-icon-device-mobile-font-family: 'codicon';
    --vscode-icon-diff-added-content: '\eadc';
    --vscode-icon-diff-added-font-family: 'codicon';
    --vscode-icon-diff-ignored-content: '\eadd';
    --vscode-icon-diff-ignored-font-family: 'codicon';
    --vscode-icon-diff-modified-content: '\eade';
    --vscode-icon-diff-modified-font-family: 'codicon';
    --vscode-icon-diff-removed-content: '\eadf';
    --vscode-icon-diff-removed-font-family: 'codicon';
    --vscode-icon-diff-renamed-content: '\eae0';
    --vscode-icon-diff-renamed-font-family: 'codicon';
    --vscode-icon-diff-content: '\eae1';
    --vscode-icon-diff-font-family: 'codicon';
    --vscode-icon-diff-sidebyside-content: '\eae1';
    --vscode-icon-diff-sidebyside-font-family: 'codicon';
    --vscode-icon-discard-content: '\eae2';
    --vscode-icon-discard-font-family: 'codicon';
    --vscode-icon-editor-layout-content: '\eae3';
    --vscode-icon-editor-layout-font-family: 'codicon';
    --vscode-icon-empty-window-content: '\eae4';
    --vscode-icon-empty-window-font-family: 'codicon';
    --vscode-icon-exclude-content: '\eae5';
    --vscode-icon-exclude-font-family: 'codicon';
    --vscode-icon-extensions-content: '\eae6';
    --vscode-icon-extensions-font-family: 'codicon';
    --vscode-icon-eye-closed-content: '\eae7';
    --vscode-icon-eye-closed-font-family: 'codicon';
    --vscode-icon-file-binary-content: '\eae8';
    --vscode-icon-file-binary-font-family: 'codicon';
    --vscode-icon-file-code-content: '\eae9';
    --vscode-icon-file-code-font-family: 'codicon';
    --vscode-icon-file-media-content: '\eaea';
    --vscode-icon-file-media-font-family: 'codicon';
    --vscode-icon-file-pdf-content: '\eaeb';
    --vscode-icon-file-pdf-font-family: 'codicon';
    --vscode-icon-file-submodule-content: '\eaec';
    --vscode-icon-file-submodule-font-family: 'codicon';
    --vscode-icon-file-symlink-directory-content: '\eaed';
    --vscode-icon-file-symlink-directory-font-family: 'codicon';
    --vscode-icon-file-symlink-file-content: '\eaee';
    --vscode-icon-file-symlink-file-font-family: 'codicon';
    --vscode-icon-file-zip-content: '\eaef';
    --vscode-icon-file-zip-font-family: 'codicon';
    --vscode-icon-files-content: '\eaf0';
    --vscode-icon-files-font-family: 'codicon';
    --vscode-icon-filter-content: '\eaf1';
    --vscode-icon-filter-font-family: 'codicon';
    --vscode-icon-flame-content: '\eaf2';
    --vscode-icon-flame-font-family: 'codicon';
    --vscode-icon-fold-down-content: '\eaf3';
    --vscode-icon-fold-down-font-family: 'codicon';
    --vscode-icon-fold-up-content: '\eaf4';
    --vscode-icon-fold-up-font-family: 'codicon';
    --vscode-icon-fold-content: '\eaf5';
    --vscode-icon-fold-font-family: 'codicon';
    --vscode-icon-folder-active-content: '\eaf6';
    --vscode-icon-folder-active-font-family: 'codicon';
    --vscode-icon-folder-opened-content: '\eaf7';
    --vscode-icon-folder-opened-font-family: 'codicon';
    --vscode-icon-gear-content: '\eaf8';
    --vscode-icon-gear-font-family: 'codicon';
    --vscode-icon-gift-content: '\eaf9';
    --vscode-icon-gift-font-family: 'codicon';
    --vscode-icon-gist-secret-content: '\eafa';
    --vscode-icon-gist-secret-font-family: 'codicon';
    --vscode-icon-gist-content: '\eafb';
    --vscode-icon-gist-font-family: 'codicon';
    --vscode-icon-git-commit-content: '\eafc';
    --vscode-icon-git-commit-font-family: 'codicon';
    --vscode-icon-git-compare-content: '\eafd';
    --vscode-icon-git-compare-font-family: 'codicon';
    --vscode-icon-compare-changes-content: '\eafd';
    --vscode-icon-compare-changes-font-family: 'codicon';
    --vscode-icon-git-merge-content: '\eafe';
    --vscode-icon-git-merge-font-family: 'codicon';
    --vscode-icon-github-action-content: '\eaff';
    --vscode-icon-github-action-font-family: 'codicon';
    --vscode-icon-github-alt-content: '\eb00';
    --vscode-icon-github-alt-font-family: 'codicon';
    --vscode-icon-globe-content: '\eb01';
    --vscode-icon-globe-font-family: 'codicon';
    --vscode-icon-grabber-content: '\eb02';
    --vscode-icon-grabber-font-family: 'codicon';
    --vscode-icon-graph-content: '\eb03';
    --vscode-icon-graph-font-family: 'codicon';
    --vscode-icon-gripper-content: '\eb04';
    --vscode-icon-gripper-font-family: 'codicon';
    --vscode-icon-heart-content: '\eb05';
    --vscode-icon-heart-font-family: 'codicon';
    --vscode-icon-home-content: '\eb06';
    --vscode-icon-home-font-family: 'codicon';
    --vscode-icon-horizontal-rule-content: '\eb07';
    --vscode-icon-horizontal-rule-font-family: 'codicon';
    --vscode-icon-hubot-content: '\eb08';
    --vscode-icon-hubot-font-family: 'codicon';
    --vscode-icon-inbox-content: '\eb09';
    --vscode-icon-inbox-font-family: 'codicon';
    --vscode-icon-issue-reopened-content: '\eb0b';
    --vscode-icon-issue-reopened-font-family: 'codicon';
    --vscode-icon-issues-content: '\eb0c';
    --vscode-icon-issues-font-family: 'codicon';
    --vscode-icon-italic-content: '\eb0d';
    --vscode-icon-italic-font-family: 'codicon';
    --vscode-icon-jersey-content: '\eb0e';
    --vscode-icon-jersey-font-family: 'codicon';
    --vscode-icon-json-content: '\eb0f';
    --vscode-icon-json-font-family: 'codicon';
    --vscode-icon-kebab-vertical-content: '\eb10';
    --vscode-icon-kebab-vertical-font-family: 'codicon';
    --vscode-icon-key-content: '\eb11';
    --vscode-icon-key-font-family: 'codicon';
    --vscode-icon-law-content: '\eb12';
    --vscode-icon-law-font-family: 'codicon';
    --vscode-icon-lightbulb-autofix-content: '\eb13';
    --vscode-icon-lightbulb-autofix-font-family: 'codicon';
    --vscode-icon-link-external-content: '\eb14';
    --vscode-icon-link-external-font-family: 'codicon';
    --vscode-icon-link-content: '\eb15';
    --vscode-icon-link-font-family: 'codicon';
    --vscode-icon-list-ordered-content: '\eb16';
    --vscode-icon-list-ordered-font-family: 'codicon';
    --vscode-icon-list-unordered-content: '\eb17';
    --vscode-icon-list-unordered-font-family: 'codicon';
    --vscode-icon-live-share-content: '\eb18';
    --vscode-icon-live-share-font-family: 'codicon';
    --vscode-icon-loading-content: '\eb19';
    --vscode-icon-loading-font-family: 'codicon';
    --vscode-icon-location-content: '\eb1a';
    --vscode-icon-location-font-family: 'codicon';
    --vscode-icon-mail-read-content: '\eb1b';
    --vscode-icon-mail-read-font-family: 'codicon';
    --vscode-icon-mail-content: '\eb1c';
    --vscode-icon-mail-font-family: 'codicon';
    --vscode-icon-markdown-content: '\eb1d';
    --vscode-icon-markdown-font-family: 'codicon';
    --vscode-icon-megaphone-content: '\eb1e';
    --vscode-icon-megaphone-font-family: 'codicon';
    --vscode-icon-mention-content: '\eb1f';
    --vscode-icon-mention-font-family: 'codicon';
    --vscode-icon-milestone-content: '\eb20';
    --vscode-icon-milestone-font-family: 'codicon';
    --vscode-icon-git-pull-request-milestone-content: '\eb20';
    --vscode-icon-git-pull-request-milestone-font-family: 'codicon';
    --vscode-icon-mortar-board-content: '\eb21';
    --vscode-icon-mortar-board-font-family: 'codicon';
    --vscode-icon-move-content: '\eb22';
    --vscode-icon-move-font-family: 'codicon';
    --vscode-icon-multiple-windows-content: '\eb23';
    --vscode-icon-multiple-windows-font-family: 'codicon';
    --vscode-icon-mute-content: '\eb24';
    --vscode-icon-mute-font-family: 'codicon';
    --vscode-icon-no-newline-content: '\eb25';
    --vscode-icon-no-newline-font-family: 'codicon';
    --vscode-icon-note-content: '\eb26';
    --vscode-icon-note-font-family: 'codicon';
    --vscode-icon-octoface-content: '\eb27';
    --vscode-icon-octoface-font-family: 'codicon';
    --vscode-icon-open-preview-content: '\eb28';
    --vscode-icon-open-preview-font-family: 'codicon';
    --vscode-icon-package-content: '\eb29';
    --vscode-icon-package-font-family: 'codicon';
    --vscode-icon-paintcan-content: '\eb2a';
    --vscode-icon-paintcan-font-family: 'codicon';
    --vscode-icon-pin-content: '\eb2b';
    --vscode-icon-pin-font-family: 'codicon';
    --vscode-icon-play-content: '\eb2c';
    --vscode-icon-play-font-family: 'codicon';
    --vscode-icon-run-content: '\eb2c';
    --vscode-icon-run-font-family: 'codicon';
    --vscode-icon-plug-content: '\eb2d';
    --vscode-icon-plug-font-family: 'codicon';
    --vscode-icon-preserve-case-content: '\eb2e';
    --vscode-icon-preserve-case-font-family: 'codicon';
    --vscode-icon-preview-content: '\eb2f';
    --vscode-icon-preview-font-family: 'codicon';
    --vscode-icon-project-content: '\eb30';
    --vscode-icon-project-font-family: 'codicon';
    --vscode-icon-pulse-content: '\eb31';
    --vscode-icon-pulse-font-family: 'codicon';
    --vscode-icon-question-content: '\eb32';
    --vscode-icon-question-font-family: 'codicon';
    --vscode-icon-quote-content: '\eb33';
    --vscode-icon-quote-font-family: 'codicon';
    --vscode-icon-radio-tower-content: '\eb34';
    --vscode-icon-radio-tower-font-family: 'codicon';
    --vscode-icon-reactions-content: '\eb35';
    --vscode-icon-reactions-font-family: 'codicon';
    --vscode-icon-references-content: '\eb36';
    --vscode-icon-references-font-family: 'codicon';
    --vscode-icon-refresh-content: '\eb37';
    --vscode-icon-refresh-font-family: 'codicon';
    --vscode-icon-regex-content: '\eb38';
    --vscode-icon-regex-font-family: 'codicon';
    --vscode-icon-remote-explorer-content: '\eb39';
    --vscode-icon-remote-explorer-font-family: 'codicon';
    --vscode-icon-remote-content: '\eb3a';
    --vscode-icon-remote-font-family: 'codicon';
    --vscode-icon-remove-content: '\eb3b';
    --vscode-icon-remove-font-family: 'codicon';
    --vscode-icon-replace-all-content: '\eb3c';
    --vscode-icon-replace-all-font-family: 'codicon';
    --vscode-icon-replace-content: '\eb3d';
    --vscode-icon-replace-font-family: 'codicon';
    --vscode-icon-repo-clone-content: '\eb3e';
    --vscode-icon-repo-clone-font-family: 'codicon';
    --vscode-icon-repo-force-push-content: '\eb3f';
    --vscode-icon-repo-force-push-font-family: 'codicon';
    --vscode-icon-repo-pull-content: '\eb40';
    --vscode-icon-repo-pull-font-family: 'codicon';
    --vscode-icon-repo-push-content: '\eb41';
    --vscode-icon-repo-push-font-family: 'codicon';
    --vscode-icon-report-content: '\eb42';
    --vscode-icon-report-font-family: 'codicon';
    --vscode-icon-request-changes-content: '\eb43';
    --vscode-icon-request-changes-font-family: 'codicon';
    --vscode-icon-rocket-content: '\eb44';
    --vscode-icon-rocket-font-family: 'codicon';
    --vscode-icon-root-folder-opened-content: '\eb45';
    --vscode-icon-root-folder-opened-font-family: 'codicon';
    --vscode-icon-root-folder-content: '\eb46';
    --vscode-icon-root-folder-font-family: 'codicon';
    --vscode-icon-rss-content: '\eb47';
    --vscode-icon-rss-font-family: 'codicon';
    --vscode-icon-ruby-content: '\eb48';
    --vscode-icon-ruby-font-family: 'codicon';
    --vscode-icon-save-all-content: '\eb49';
    --vscode-icon-save-all-font-family: 'codicon';
    --vscode-icon-save-as-content: '\eb4a';
    --vscode-icon-save-as-font-family: 'codicon';
    --vscode-icon-save-content: '\eb4b';
    --vscode-icon-save-font-family: 'codicon';
    --vscode-icon-screen-full-content: '\eb4c';
    --vscode-icon-screen-full-font-family: 'codicon';
    --vscode-icon-screen-normal-content: '\eb4d';
    --vscode-icon-screen-normal-font-family: 'codicon';
    --vscode-icon-search-stop-content: '\eb4e';
    --vscode-icon-search-stop-font-family: 'codicon';
    --vscode-icon-server-content: '\eb50';
    --vscode-icon-server-font-family: 'codicon';
    --vscode-icon-settings-gear-content: '\eb51';
    --vscode-icon-settings-gear-font-family: 'codicon';
    --vscode-icon-settings-content: '\eb52';
    --vscode-icon-settings-font-family: 'codicon';
    --vscode-icon-shield-content: '\eb53';
    --vscode-icon-shield-font-family: 'codicon';
    --vscode-icon-smiley-content: '\eb54';
    --vscode-icon-smiley-font-family: 'codicon';
    --vscode-icon-sort-precedence-content: '\eb55';
    --vscode-icon-sort-precedence-font-family: 'codicon';
    --vscode-icon-split-horizontal-content: '\eb56';
    --vscode-icon-split-horizontal-font-family: 'codicon';
    --vscode-icon-split-vertical-content: '\eb57';
    --vscode-icon-split-vertical-font-family: 'codicon';
    --vscode-icon-squirrel-content: '\eb58';
    --vscode-icon-squirrel-font-family: 'codicon';
    --vscode-icon-star-full-content: '\eb59';
    --vscode-icon-star-full-font-family: 'codicon';
    --vscode-icon-star-half-content: '\eb5a';
    --vscode-icon-star-half-font-family: 'codicon';
    --vscode-icon-symbol-class-content: '\eb5b';
    --vscode-icon-symbol-class-font-family: 'codicon';
    --vscode-icon-symbol-color-content: '\eb5c';
    --vscode-icon-symbol-color-font-family: 'codicon';
    --vscode-icon-symbol-constant-content: '\eb5d';
    --vscode-icon-symbol-constant-font-family: 'codicon';
    --vscode-icon-symbol-enum-member-content: '\eb5e';
    --vscode-icon-symbol-enum-member-font-family: 'codicon';
    --vscode-icon-symbol-field-content: '\eb5f';
    --vscode-icon-symbol-field-font-family: 'codicon';
    --vscode-icon-symbol-file-content: '\eb60';
    --vscode-icon-symbol-file-font-family: 'codicon';
    --vscode-icon-symbol-interface-content: '\eb61';
    --vscode-icon-symbol-interface-font-family: 'codicon';
    --vscode-icon-symbol-keyword-content: '\eb62';
    --vscode-icon-symbol-keyword-font-family: 'codicon';
    --vscode-icon-symbol-misc-content: '\eb63';
    --vscode-icon-symbol-misc-font-family: 'codicon';
    --vscode-icon-symbol-operator-content: '\eb64';
    --vscode-icon-symbol-operator-font-family: 'codicon';
    --vscode-icon-symbol-property-content: '\eb65';
    --vscode-icon-symbol-property-font-family: 'codicon';
    --vscode-icon-wrench-content: '\eb65';
    --vscode-icon-wrench-font-family: 'codicon';
    --vscode-icon-wrench-subaction-content: '\eb65';
    --vscode-icon-wrench-subaction-font-family: 'codicon';
    --vscode-icon-symbol-snippet-content: '\eb66';
    --vscode-icon-symbol-snippet-font-family: 'codicon';
    --vscode-icon-tasklist-content: '\eb67';
    --vscode-icon-tasklist-font-family: 'codicon';
    --vscode-icon-telescope-content: '\eb68';
    --vscode-icon-telescope-font-family: 'codicon';
    --vscode-icon-text-size-content: '\eb69';
    --vscode-icon-text-size-font-family: 'codicon';
    --vscode-icon-three-bars-content: '\eb6a';
    --vscode-icon-three-bars-font-family: 'codicon';
    --vscode-icon-thumbsdown-content: '\eb6b';
    --vscode-icon-thumbsdown-font-family: 'codicon';
    --vscode-icon-thumbsup-content: '\eb6c';
    --vscode-icon-thumbsup-font-family: 'codicon';
    --vscode-icon-tools-content: '\eb6d';
    --vscode-icon-tools-font-family: 'codicon';
    --vscode-icon-triangle-down-content: '\eb6e';
    --vscode-icon-triangle-down-font-family: 'codicon';
    --vscode-icon-triangle-left-content: '\eb6f';
    --vscode-icon-triangle-left-font-family: 'codicon';
    --vscode-icon-triangle-right-content: '\eb70';
    --vscode-icon-triangle-right-font-family: 'codicon';
    --vscode-icon-triangle-up-content: '\eb71';
    --vscode-icon-triangle-up-font-family: 'codicon';
    --vscode-icon-twitter-content: '\eb72';
    --vscode-icon-twitter-font-family: 'codicon';
    --vscode-icon-unfold-content: '\eb73';
    --vscode-icon-unfold-font-family: 'codicon';
    --vscode-icon-unlock-content: '\eb74';
    --vscode-icon-unlock-font-family: 'codicon';
    --vscode-icon-unmute-content: '\eb75';
    --vscode-icon-unmute-font-family: 'codicon';
    --vscode-icon-unverified-content: '\eb76';
    --vscode-icon-unverified-font-family: 'codicon';
    --vscode-icon-verified-content: '\eb77';
    --vscode-icon-verified-font-family: 'codicon';
    --vscode-icon-versions-content: '\eb78';
    --vscode-icon-versions-font-family: 'codicon';
    --vscode-icon-vm-active-content: '\eb79';
    --vscode-icon-vm-active-font-family: 'codicon';
    --vscode-icon-vm-outline-content: '\eb7a';
    --vscode-icon-vm-outline-font-family: 'codicon';
    --vscode-icon-vm-running-content: '\eb7b';
    --vscode-icon-vm-running-font-family: 'codicon';
    --vscode-icon-watch-content: '\eb7c';
    --vscode-icon-watch-font-family: 'codicon';
    --vscode-icon-whitespace-content: '\eb7d';
    --vscode-icon-whitespace-font-family: 'codicon';
    --vscode-icon-whole-word-content: '\eb7e';
    --vscode-icon-whole-word-font-family: 'codicon';
    --vscode-icon-window-content: '\eb7f';
    --vscode-icon-window-font-family: 'codicon';
    --vscode-icon-word-wrap-content: '\eb80';
    --vscode-icon-word-wrap-font-family: 'codicon';
    --vscode-icon-zoom-in-content: '\eb81';
    --vscode-icon-zoom-in-font-family: 'codicon';
    --vscode-icon-zoom-out-content: '\eb82';
    --vscode-icon-zoom-out-font-family: 'codicon';
    --vscode-icon-list-filter-content: '\eb83';
    --vscode-icon-list-filter-font-family: 'codicon';
    --vscode-icon-list-flat-content: '\eb84';
    --vscode-icon-list-flat-font-family: 'codicon';
    --vscode-icon-list-selection-content: '\eb85';
    --vscode-icon-list-selection-font-family: 'codicon';
    --vscode-icon-selection-content: '\eb85';
    --vscode-icon-selection-font-family: 'codicon';
    --vscode-icon-list-tree-content: '\eb86';
    --vscode-icon-list-tree-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-function-unverified-content: '\eb87';
    --vscode-icon-debug-breakpoint-function-unverified-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-function-content: '\eb88';
    --vscode-icon-debug-breakpoint-function-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-function-disabled-content: '\eb88';
    --vscode-icon-debug-breakpoint-function-disabled-font-family: 'codicon';
    --vscode-icon-debug-stackframe-active-content: '\eb89';
    --vscode-icon-debug-stackframe-active-font-family: 'codicon';
    --vscode-icon-circle-small-filled-content: '\eb8a';
    --vscode-icon-circle-small-filled-font-family: 'codicon';
    --vscode-icon-debug-stackframe-dot-content: '\eb8a';
    --vscode-icon-debug-stackframe-dot-font-family: 'codicon';
    --vscode-icon-terminal-decoration-mark-content: '\eb8a';
    --vscode-icon-terminal-decoration-mark-font-family: 'codicon';
    --vscode-icon-debug-stackframe-content: '\eb8b';
    --vscode-icon-debug-stackframe-font-family: 'codicon';
    --vscode-icon-debug-stackframe-focused-content: '\eb8b';
    --vscode-icon-debug-stackframe-focused-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-unsupported-content: '\eb8c';
    --vscode-icon-debug-breakpoint-unsupported-font-family: 'codicon';
    --vscode-icon-symbol-string-content: '\eb8d';
    --vscode-icon-symbol-string-font-family: 'codicon';
    --vscode-icon-debug-reverse-continue-content: '\eb8e';
    --vscode-icon-debug-reverse-continue-font-family: 'codicon';
    --vscode-icon-debug-step-back-content: '\eb8f';
    --vscode-icon-debug-step-back-font-family: 'codicon';
    --vscode-icon-debug-restart-frame-content: '\eb90';
    --vscode-icon-debug-restart-frame-font-family: 'codicon';
    --vscode-icon-debug-alt-content: '\eb91';
    --vscode-icon-debug-alt-font-family: 'codicon';
    --vscode-icon-call-incoming-content: '\eb92';
    --vscode-icon-call-incoming-font-family: 'codicon';
    --vscode-icon-call-outgoing-content: '\eb93';
    --vscode-icon-call-outgoing-font-family: 'codicon';
    --vscode-icon-menu-content: '\eb94';
    --vscode-icon-menu-font-family: 'codicon';
    --vscode-icon-expand-all-content: '\eb95';
    --vscode-icon-expand-all-font-family: 'codicon';
    --vscode-icon-feedback-content: '\eb96';
    --vscode-icon-feedback-font-family: 'codicon';
    --vscode-icon-git-pull-request-reviewer-content: '\eb96';
    --vscode-icon-git-pull-request-reviewer-font-family: 'codicon';
    --vscode-icon-group-by-ref-type-content: '\eb97';
    --vscode-icon-group-by-ref-type-font-family: 'codicon';
    --vscode-icon-ungroup-by-ref-type-content: '\eb98';
    --vscode-icon-ungroup-by-ref-type-font-family: 'codicon';
    --vscode-icon-account-content: '\eb99';
    --vscode-icon-account-font-family: 'codicon';
    --vscode-icon-git-pull-request-assignee-content: '\eb99';
    --vscode-icon-git-pull-request-assignee-font-family: 'codicon';
    --vscode-icon-bell-dot-content: '\eb9a';
    --vscode-icon-bell-dot-font-family: 'codicon';
    --vscode-icon-debug-console-content: '\eb9b';
    --vscode-icon-debug-console-font-family: 'codicon';
    --vscode-icon-library-content: '\eb9c';
    --vscode-icon-library-font-family: 'codicon';
    --vscode-icon-output-content: '\eb9d';
    --vscode-icon-output-font-family: 'codicon';
    --vscode-icon-run-all-content: '\eb9e';
    --vscode-icon-run-all-font-family: 'codicon';
    --vscode-icon-sync-ignored-content: '\eb9f';
    --vscode-icon-sync-ignored-font-family: 'codicon';
    --vscode-icon-pinned-content: '\eba0';
    --vscode-icon-pinned-font-family: 'codicon';
    --vscode-icon-github-inverted-content: '\eba1';
    --vscode-icon-github-inverted-font-family: 'codicon';
    --vscode-icon-server-process-content: '\eba2';
    --vscode-icon-server-process-font-family: 'codicon';
    --vscode-icon-server-environment-content: '\eba3';
    --vscode-icon-server-environment-font-family: 'codicon';
    --vscode-icon-pass-content: '\eba4';
    --vscode-icon-pass-font-family: 'codicon';
    --vscode-icon-issue-closed-content: '\eba4';
    --vscode-icon-issue-closed-font-family: 'codicon';
    --vscode-icon-stop-circle-content: '\eba5';
    --vscode-icon-stop-circle-font-family: 'codicon';
    --vscode-icon-play-circle-content: '\eba6';
    --vscode-icon-play-circle-font-family: 'codicon';
    --vscode-icon-record-content: '\eba7';
    --vscode-icon-record-font-family: 'codicon';
    --vscode-icon-debug-alt-small-content: '\eba8';
    --vscode-icon-debug-alt-small-font-family: 'codicon';
    --vscode-icon-vm-connect-content: '\eba9';
    --vscode-icon-vm-connect-font-family: 'codicon';
    --vscode-icon-cloud-content: '\ebaa';
    --vscode-icon-cloud-font-family: 'codicon';
    --vscode-icon-merge-content: '\ebab';
    --vscode-icon-merge-font-family: 'codicon';
    --vscode-icon-export-content: '\ebac';
    --vscode-icon-export-font-family: 'codicon';
    --vscode-icon-graph-left-content: '\ebad';
    --vscode-icon-graph-left-font-family: 'codicon';
    --vscode-icon-magnet-content: '\ebae';
    --vscode-icon-magnet-font-family: 'codicon';
    --vscode-icon-notebook-content: '\ebaf';
    --vscode-icon-notebook-font-family: 'codicon';
    --vscode-icon-redo-content: '\ebb0';
    --vscode-icon-redo-font-family: 'codicon';
    --vscode-icon-check-all-content: '\ebb1';
    --vscode-icon-check-all-font-family: 'codicon';
    --vscode-icon-pinned-dirty-content: '\ebb2';
    --vscode-icon-pinned-dirty-font-family: 'codicon';
    --vscode-icon-pass-filled-content: '\ebb3';
    --vscode-icon-pass-filled-font-family: 'codicon';
    --vscode-icon-circle-large-filled-content: '\ebb4';
    --vscode-icon-circle-large-filled-font-family: 'codicon';
    --vscode-icon-circle-large-content: '\ebb5';
    --vscode-icon-circle-large-font-family: 'codicon';
    --vscode-icon-circle-large-outline-content: '\ebb5';
    --vscode-icon-circle-large-outline-font-family: 'codicon';
    --vscode-icon-combine-content: '\ebb6';
    --vscode-icon-combine-font-family: 'codicon';
    --vscode-icon-gather-content: '\ebb6';
    --vscode-icon-gather-font-family: 'codicon';
    --vscode-icon-table-content: '\ebb7';
    --vscode-icon-table-font-family: 'codicon';
    --vscode-icon-variable-group-content: '\ebb8';
    --vscode-icon-variable-group-font-family: 'codicon';
    --vscode-icon-type-hierarchy-content: '\ebb9';
    --vscode-icon-type-hierarchy-font-family: 'codicon';
    --vscode-icon-type-hierarchy-sub-content: '\ebba';
    --vscode-icon-type-hierarchy-sub-font-family: 'codicon';
    --vscode-icon-type-hierarchy-super-content: '\ebbb';
    --vscode-icon-type-hierarchy-super-font-family: 'codicon';
    --vscode-icon-git-pull-request-create-content: '\ebbc';
    --vscode-icon-git-pull-request-create-font-family: 'codicon';
    --vscode-icon-run-above-content: '\ebbd';
    --vscode-icon-run-above-font-family: 'codicon';
    --vscode-icon-run-below-content: '\ebbe';
    --vscode-icon-run-below-font-family: 'codicon';
    --vscode-icon-notebook-template-content: '\ebbf';
    --vscode-icon-notebook-template-font-family: 'codicon';
    --vscode-icon-debug-rerun-content: '\ebc0';
    --vscode-icon-debug-rerun-font-family: 'codicon';
    --vscode-icon-workspace-trusted-content: '\ebc1';
    --vscode-icon-workspace-trusted-font-family: 'codicon';
    --vscode-icon-workspace-untrusted-content: '\ebc2';
    --vscode-icon-workspace-untrusted-font-family: 'codicon';
    --vscode-icon-workspace-unknown-content: '\ebc3';
    --vscode-icon-workspace-unknown-font-family: 'codicon';
    --vscode-icon-terminal-cmd-content: '\ebc4';
    --vscode-icon-terminal-cmd-font-family: 'codicon';
    --vscode-icon-terminal-debian-content: '\ebc5';
    --vscode-icon-terminal-debian-font-family: 'codicon';
    --vscode-icon-terminal-linux-content: '\ebc6';
    --vscode-icon-terminal-linux-font-family: 'codicon';
    --vscode-icon-terminal-powershell-content: '\ebc7';
    --vscode-icon-terminal-powershell-font-family: 'codicon';
    --vscode-icon-terminal-tmux-content: '\ebc8';
    --vscode-icon-terminal-tmux-font-family: 'codicon';
    --vscode-icon-terminal-ubuntu-content: '\ebc9';
    --vscode-icon-terminal-ubuntu-font-family: 'codicon';
    --vscode-icon-terminal-bash-content: '\ebca';
    --vscode-icon-terminal-bash-font-family: 'codicon';
    --vscode-icon-arrow-swap-content: '\ebcb';
    --vscode-icon-arrow-swap-font-family: 'codicon';
    --vscode-icon-copy-content: '\ebcc';
    --vscode-icon-copy-font-family: 'codicon';
    --vscode-icon-person-add-content: '\ebcd';
    --vscode-icon-person-add-font-family: 'codicon';
    --vscode-icon-filter-filled-content: '\ebce';
    --vscode-icon-filter-filled-font-family: 'codicon';
    --vscode-icon-wand-content: '\ebcf';
    --vscode-icon-wand-font-family: 'codicon';
    --vscode-icon-debug-line-by-line-content: '\ebd0';
    --vscode-icon-debug-line-by-line-font-family: 'codicon';
    --vscode-icon-inspect-content: '\ebd1';
    --vscode-icon-inspect-font-family: 'codicon';
    --vscode-icon-layers-content: '\ebd2';
    --vscode-icon-layers-font-family: 'codicon';
    --vscode-icon-layers-dot-content: '\ebd3';
    --vscode-icon-layers-dot-font-family: 'codicon';
    --vscode-icon-layers-active-content: '\ebd4';
    --vscode-icon-layers-active-font-family: 'codicon';
    --vscode-icon-compass-content: '\ebd5';
    --vscode-icon-compass-font-family: 'codicon';
    --vscode-icon-compass-dot-content: '\ebd6';
    --vscode-icon-compass-dot-font-family: 'codicon';
    --vscode-icon-compass-active-content: '\ebd7';
    --vscode-icon-compass-active-font-family: 'codicon';
    --vscode-icon-azure-content: '\ebd8';
    --vscode-icon-azure-font-family: 'codicon';
    --vscode-icon-issue-draft-content: '\ebd9';
    --vscode-icon-issue-draft-font-family: 'codicon';
    --vscode-icon-git-pull-request-closed-content: '\ebda';
    --vscode-icon-git-pull-request-closed-font-family: 'codicon';
    --vscode-icon-git-pull-request-draft-content: '\ebdb';
    --vscode-icon-git-pull-request-draft-font-family: 'codicon';
    --vscode-icon-debug-all-content: '\ebdc';
    --vscode-icon-debug-all-font-family: 'codicon';
    --vscode-icon-debug-coverage-content: '\ebdd';
    --vscode-icon-debug-coverage-font-family: 'codicon';
    --vscode-icon-run-errors-content: '\ebde';
    --vscode-icon-run-errors-font-family: 'codicon';
    --vscode-icon-folder-library-content: '\ebdf';
    --vscode-icon-folder-library-font-family: 'codicon';
    --vscode-icon-debug-continue-small-content: '\ebe0';
    --vscode-icon-debug-continue-small-font-family: 'codicon';
    --vscode-icon-beaker-stop-content: '\ebe1';
    --vscode-icon-beaker-stop-font-family: 'codicon';
    --vscode-icon-graph-line-content: '\ebe2';
    --vscode-icon-graph-line-font-family: 'codicon';
    --vscode-icon-graph-scatter-content: '\ebe3';
    --vscode-icon-graph-scatter-font-family: 'codicon';
    --vscode-icon-pie-chart-content: '\ebe4';
    --vscode-icon-pie-chart-font-family: 'codicon';
    --vscode-icon-bracket-content: '\eb0f';
    --vscode-icon-bracket-font-family: 'codicon';
    --vscode-icon-bracket-dot-content: '\ebe5';
    --vscode-icon-bracket-dot-font-family: 'codicon';
    --vscode-icon-bracket-error-content: '\ebe6';
    --vscode-icon-bracket-error-font-family: 'codicon';
    --vscode-icon-lock-small-content: '\ebe7';
    --vscode-icon-lock-small-font-family: 'codicon';
    --vscode-icon-azure-devops-content: '\ebe8';
    --vscode-icon-azure-devops-font-family: 'codicon';
    --vscode-icon-verified-filled-content: '\ebe9';
    --vscode-icon-verified-filled-font-family: 'codicon';
    --vscode-icon-newline-content: '\ebea';
    --vscode-icon-newline-font-family: 'codicon';
    --vscode-icon-layout-content: '\ebeb';
    --vscode-icon-layout-font-family: 'codicon';
    --vscode-icon-layout-activitybar-left-content: '\ebec';
    --vscode-icon-layout-activitybar-left-font-family: 'codicon';
    --vscode-icon-layout-activitybar-right-content: '\ebed';
    --vscode-icon-layout-activitybar-right-font-family: 'codicon';
    --vscode-icon-layout-panel-left-content: '\ebee';
    --vscode-icon-layout-panel-left-font-family: 'codicon';
    --vscode-icon-layout-panel-center-content: '\ebef';
    --vscode-icon-layout-panel-center-font-family: 'codicon';
    --vscode-icon-layout-panel-justify-content: '\ebf0';
    --vscode-icon-layout-panel-justify-font-family: 'codicon';
    --vscode-icon-layout-panel-right-content: '\ebf1';
    --vscode-icon-layout-panel-right-font-family: 'codicon';
    --vscode-icon-layout-panel-content: '\ebf2';
    --vscode-icon-layout-panel-font-family: 'codicon';
    --vscode-icon-layout-sidebar-left-content: '\ebf3';
    --vscode-icon-layout-sidebar-left-font-family: 'codicon';
    --vscode-icon-layout-sidebar-right-content: '\ebf4';
    --vscode-icon-layout-sidebar-right-font-family: 'codicon';
    --vscode-icon-layout-statusbar-content: '\ebf5';
    --vscode-icon-layout-statusbar-font-family: 'codicon';
    --vscode-icon-layout-menubar-content: '\ebf6';
    --vscode-icon-layout-menubar-font-family: 'codicon';
    --vscode-icon-layout-centered-content: '\ebf7';
    --vscode-icon-layout-centered-font-family: 'codicon';
    --vscode-icon-target-content: '\ebf8';
    --vscode-icon-target-font-family: 'codicon';
    --vscode-icon-indent-content: '\ebf9';
    --vscode-icon-indent-font-family: 'codicon';
    --vscode-icon-record-small-content: '\ebfa';
    --vscode-icon-record-small-font-family: 'codicon';
    --vscode-icon-error-small-content: '\ebfb';
    --vscode-icon-error-small-font-family: 'codicon';
    --vscode-icon-terminal-decoration-error-content: '\ebfb';
    --vscode-icon-terminal-decoration-error-font-family: 'codicon';
    --vscode-icon-arrow-circle-down-content: '\ebfc';
    --vscode-icon-arrow-circle-down-font-family: 'codicon';
    --vscode-icon-arrow-circle-left-content: '\ebfd';
    --vscode-icon-arrow-circle-left-font-family: 'codicon';
    --vscode-icon-arrow-circle-right-content: '\ebfe';
    --vscode-icon-arrow-circle-right-font-family: 'codicon';
    --vscode-icon-arrow-circle-up-content: '\ebff';
    --vscode-icon-arrow-circle-up-font-family: 'codicon';
    --vscode-icon-layout-sidebar-right-off-content: '\ec00';
    --vscode-icon-layout-sidebar-right-off-font-family: 'codicon';
    --vscode-icon-layout-panel-off-content: '\ec01';
    --vscode-icon-layout-panel-off-font-family: 'codicon';
    --vscode-icon-layout-sidebar-left-off-content: '\ec02';
    --vscode-icon-layout-sidebar-left-off-font-family: 'codicon';
    --vscode-icon-blank-content: '\ec03';
    --vscode-icon-blank-font-family: 'codicon';
    --vscode-icon-heart-filled-content: '\ec04';
    --vscode-icon-heart-filled-font-family: 'codicon';
    --vscode-icon-map-content: '\ec05';
    --vscode-icon-map-font-family: 'codicon';
    --vscode-icon-map-horizontal-content: '\ec05';
    --vscode-icon-map-horizontal-font-family: 'codicon';
    --vscode-icon-fold-horizontal-content: '\ec05';
    --vscode-icon-fold-horizontal-font-family: 'codicon';
    --vscode-icon-map-filled-content: '\ec06';
    --vscode-icon-map-filled-font-family: 'codicon';
    --vscode-icon-map-horizontal-filled-content: '\ec06';
    --vscode-icon-map-horizontal-filled-font-family: 'codicon';
    --vscode-icon-fold-horizontal-filled-content: '\ec06';
    --vscode-icon-fold-horizontal-filled-font-family: 'codicon';
    --vscode-icon-circle-small-content: '\ec07';
    --vscode-icon-circle-small-font-family: 'codicon';
    --vscode-icon-bell-slash-content: '\ec08';
    --vscode-icon-bell-slash-font-family: 'codicon';
    --vscode-icon-bell-slash-dot-content: '\ec09';
    --vscode-icon-bell-slash-dot-font-family: 'codicon';
    --vscode-icon-comment-unresolved-content: '\ec0a';
    --vscode-icon-comment-unresolved-font-family: 'codicon';
    --vscode-icon-git-pull-request-go-to-changes-content: '\ec0b';
    --vscode-icon-git-pull-request-go-to-changes-font-family: 'codicon';
    --vscode-icon-git-pull-request-new-changes-content: '\ec0c';
    --vscode-icon-git-pull-request-new-changes-font-family: 'codicon';
    --vscode-icon-search-fuzzy-content: '\ec0d';
    --vscode-icon-search-fuzzy-font-family: 'codicon';
    --vscode-icon-comment-draft-content: '\ec0e';
    --vscode-icon-comment-draft-font-family: 'codicon';
    --vscode-icon-send-content: '\ec0f';
    --vscode-icon-send-font-family: 'codicon';
    --vscode-icon-sparkle-content: '\ec10';
    --vscode-icon-sparkle-font-family: 'codicon';
    --vscode-icon-insert-content: '\ec11';
    --vscode-icon-insert-font-family: 'codicon';
    --vscode-icon-mic-content: '\ec12';
    --vscode-icon-mic-font-family: 'codicon';
    --vscode-icon-thumbsdown-filled-content: '\ec13';
    --vscode-icon-thumbsdown-filled-font-family: 'codicon';
    --vscode-icon-thumbsup-filled-content: '\ec14';
    --vscode-icon-thumbsup-filled-font-family: 'codicon';
    --vscode-icon-coffee-content: '\ec15';
    --vscode-icon-coffee-font-family: 'codicon';
    --vscode-icon-snake-content: '\ec16';
    --vscode-icon-snake-font-family: 'codicon';
    --vscode-icon-game-content: '\ec17';
    --vscode-icon-game-font-family: 'codicon';
    --vscode-icon-vr-content: '\ec18';
    --vscode-icon-vr-font-family: 'codicon';
    --vscode-icon-chip-content: '\ec19';
    --vscode-icon-chip-font-family: 'codicon';
    --vscode-icon-piano-content: '\ec1a';
    --vscode-icon-piano-font-family: 'codicon';
    --vscode-icon-music-content: '\ec1b';
    --vscode-icon-music-font-family: 'codicon';
    --vscode-icon-mic-filled-content: '\ec1c';
    --vscode-icon-mic-filled-font-family: 'codicon';
    --vscode-icon-repo-fetch-content: '\ec1d';
    --vscode-icon-repo-fetch-font-family: 'codicon';
    --vscode-icon-copilot-content: '\ec1e';
    --vscode-icon-copilot-font-family: 'codicon';
    --vscode-icon-lightbulb-sparkle-content: '\ec1f';
    --vscode-icon-lightbulb-sparkle-font-family: 'codicon';
    --vscode-icon-robot-content: '\ec20';
    --vscode-icon-robot-font-family: 'codicon';
    --vscode-icon-sparkle-filled-content: '\ec21';
    --vscode-icon-sparkle-filled-font-family: 'codicon';
    --vscode-icon-diff-single-content: '\ec22';
    --vscode-icon-diff-single-font-family: 'codicon';
    --vscode-icon-diff-multiple-content: '\ec23';
    --vscode-icon-diff-multiple-font-family: 'codicon';
    --vscode-icon-surround-with-content: '\ec24';
    --vscode-icon-surround-with-font-family: 'codicon';
    --vscode-icon-share-content: '\ec25';
    --vscode-icon-share-font-family: 'codicon';
    --vscode-icon-git-stash-content: '\ec26';
    --vscode-icon-git-stash-font-family: 'codicon';
    --vscode-icon-git-stash-apply-content: '\ec27';
    --vscode-icon-git-stash-apply-font-family: 'codicon';
    --vscode-icon-git-stash-pop-content: '\ec28';
    --vscode-icon-git-stash-pop-font-family: 'codicon';
    --vscode-icon-vscode-content: '\ec29';
    --vscode-icon-vscode-font-family: 'codicon';
    --vscode-icon-vscode-insiders-content: '\ec2a';
    --vscode-icon-vscode-insiders-font-family: 'codicon';
    --vscode-icon-code-oss-content: '\ec2b';
    --vscode-icon-code-oss-font-family: 'codicon';
    --vscode-icon-run-coverage-content: '\ec2c';
    --vscode-icon-run-coverage-font-family: 'codicon';
    --vscode-icon-run-all-coverage-content: '\ec2d';
    --vscode-icon-run-all-coverage-font-family: 'codicon';
    --vscode-icon-coverage-content: '\ec2e';
    --vscode-icon-coverage-font-family: 'codicon';
    --vscode-icon-github-project-content: '\ec2f';
    --vscode-icon-github-project-font-family: 'codicon';
    --vscode-icon-map-vertical-content: '\ec30';
    --vscode-icon-map-vertical-font-family: 'codicon';
    --vscode-icon-fold-vertical-content: '\ec30';
    --vscode-icon-fold-vertical-font-family: 'codicon';
    --vscode-icon-map-vertical-filled-content: '\ec31';
    --vscode-icon-map-vertical-filled-font-family: 'codicon';
    --vscode-icon-fold-vertical-filled-content: '\ec31';
    --vscode-icon-fold-vertical-filled-font-family: 'codicon';
    --vscode-icon-go-to-search-content: '\ec32';
    --vscode-icon-go-to-search-font-family: 'codicon';
    --vscode-icon-percentage-content: '\ec33';
    --vscode-icon-percentage-font-family: 'codicon';
    --vscode-icon-sort-percentage-content: '\ec33';
    --vscode-icon-sort-percentage-font-family: 'codicon';
    --vscode-icon-attach-content: '\ec34';
    --vscode-icon-attach-font-family: 'codicon';
    --vscode-icon-go-to-editing-session-content: '\ec35';
    --vscode-icon-go-to-editing-session-font-family: 'codicon';
    --vscode-icon-edit-session-content: '\ec36';
    --vscode-icon-edit-session-font-family: 'codicon';
    --vscode-icon-code-review-content: '\ec37';
    --vscode-icon-code-review-font-family: 'codicon';
    --vscode-icon-copilot-warning-content: '\ec38';
    --vscode-icon-copilot-warning-font-family: 'codicon';
    --vscode-icon-python-content: '\ec39';
    --vscode-icon-python-font-family: 'codicon';
    --vscode-icon-copilot-large-content: '\ec3a';
    --vscode-icon-copilot-large-font-family: 'codicon';
    --vscode-icon-copilot-warning-large-content: '\ec3b';
    --vscode-icon-copilot-warning-large-font-family: 'codicon';
    --vscode-icon-dialog-error-content: '\ea87';
    --vscode-icon-dialog-error-font-family: 'codicon';
    --vscode-icon-dialog-warning-content: '\ea6c';
    --vscode-icon-dialog-warning-font-family: 'codicon';
    --vscode-icon-dialog-info-content: '\ea74';
    --vscode-icon-dialog-info-font-family: 'codicon';
    --vscode-icon-dialog-close-content: '\ea76';
    --vscode-icon-dialog-close-font-family: 'codicon';
    --vscode-icon-tree-item-expanded-content: '\eab4';
    --vscode-icon-tree-item-expanded-font-family: 'codicon';
    --vscode-icon-tree-filter-on-type-on-content: '\eb83';
    --vscode-icon-tree-filter-on-type-on-font-family: 'codicon';
    --vscode-icon-tree-filter-on-type-off-content: '\eb85';
    --vscode-icon-tree-filter-on-type-off-font-family: 'codicon';
    --vscode-icon-tree-filter-clear-content: '\ea76';
    --vscode-icon-tree-filter-clear-font-family: 'codicon';
    --vscode-icon-tree-item-loading-content: '\eb19';
    --vscode-icon-tree-item-loading-font-family: 'codicon';
    --vscode-icon-menu-selection-content: '\eab2';
    --vscode-icon-menu-selection-font-family: 'codicon';
    --vscode-icon-menu-submenu-content: '\eab6';
    --vscode-icon-menu-submenu-font-family: 'codicon';
    --vscode-icon-menubar-more-content: '\ea7c';
    --vscode-icon-menubar-more-font-family: 'codicon';
    --vscode-icon-scrollbar-button-left-content: '\eb6f';
    --vscode-icon-scrollbar-button-left-font-family: 'codicon';
    --vscode-icon-scrollbar-button-right-content: '\eb70';
    --vscode-icon-scrollbar-button-right-font-family: 'codicon';
    --vscode-icon-scrollbar-button-up-content: '\eb71';
    --vscode-icon-scrollbar-button-up-font-family: 'codicon';
    --vscode-icon-scrollbar-button-down-content: '\eb6e';
    --vscode-icon-scrollbar-button-down-font-family: 'codicon';
    --vscode-icon-toolbar-more-content: '\ea7c';
    --vscode-icon-toolbar-more-font-family: 'codicon';
    --vscode-icon-quick-input-back-content: '\ea9b';
    --vscode-icon-quick-input-back-font-family: 'codicon';
    --vscode-icon-drop-down-button-content: '\eab4';
    --vscode-icon-drop-down-button-font-family: 'codicon';
    --vscode-icon-symbol-customcolor-content: '\eb5c';
    --vscode-icon-symbol-customcolor-font-family: 'codicon';
    --vscode-icon-workspace-unspecified-content: '\ebc3';
    --vscode-icon-workspace-unspecified-font-family: 'codicon';
    --vscode-icon-git-fetch-content: '\ec1d';
    --vscode-icon-git-fetch-font-family: 'codicon';
    --vscode-icon-lightbulb-sparkle-autofix-content: '\ec1f';
    --vscode-icon-lightbulb-sparkle-autofix-font-family: 'codicon';
    --vscode-icon-debug-breakpoint-pending-content: '\ebd9';
    --vscode-icon-debug-breakpoint-pending-font-family: 'codicon';
    --vscode-icon-widget-close-content: '\ea76';
    --vscode-icon-widget-close-font-family: 'codicon';
    --vscode-icon-goto-previous-location-content: '\eaa1';
    --vscode-icon-goto-previous-location-font-family: 'codicon';
    --vscode-icon-goto-next-location-content: '\ea9a';
    --vscode-icon-goto-next-location-font-family: 'codicon';
    --vscode-icon-diff-review-insert-content: '\ea60';
    --vscode-icon-diff-review-insert-font-family: 'codicon';
    --vscode-icon-diff-review-remove-content: '\eb3b';
    --vscode-icon-diff-review-remove-font-family: 'codicon';
    --vscode-icon-diff-review-close-content: '\ea76';
    --vscode-icon-diff-review-close-font-family: 'codicon';
    --vscode-icon-diff-insert-content: '\ea60';
    --vscode-icon-diff-insert-font-family: 'codicon';
    --vscode-icon-diff-remove-content: '\eb3b';
    --vscode-icon-diff-remove-font-family: 'codicon';
    --vscode-icon-folding-expanded-content: '\eab4';
    --vscode-icon-folding-expanded-font-family: 'codicon';
    --vscode-icon-folding-collapsed-content: '\eab6';
    --vscode-icon-folding-collapsed-font-family: 'codicon';
    --vscode-icon-folding-manual-collapsed-content: '\eab6';
    --vscode-icon-folding-manual-collapsed-font-family: 'codicon';
    --vscode-icon-folding-manual-expanded-content: '\eab4';
    --vscode-icon-folding-manual-expanded-font-family: 'codicon';
    --vscode-icon-settings-sync-view-icon-content: '\ea77';
    --vscode-icon-settings-sync-view-icon-font-family: 'codicon';
    --vscode-icon-inline-suggestion-hints-next-content: '\eab6';
    --vscode-icon-inline-suggestion-hints-next-font-family: 'codicon';
    --vscode-icon-inline-suggestion-hints-previous-content: '\eab5';
    --vscode-icon-inline-suggestion-hints-previous-font-family: 'codicon';
    --vscode-icon-suggest-more-info-content: '\eab6';
    --vscode-icon-suggest-more-info-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-content: '\ea61';
    --vscode-icon-gutter-lightbulb-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-auto-fix-content: '\eb13';
    --vscode-icon-gutter-lightbulb-auto-fix-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-sparkle-content: '\ec1f';
    --vscode-icon-gutter-lightbulb-sparkle-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-aifix-auto-fix-content: '\ec1f';
    --vscode-icon-gutter-lightbulb-aifix-auto-fix-font-family: 'codicon';
    --vscode-icon-gutter-lightbulb-sparkle-filled-content: '\ec21';
    --vscode-icon-gutter-lightbulb-sparkle-filled-font-family: 'codicon';
    --vscode-icon-hover-increase-verbosity-content: '\ea60';
    --vscode-icon-hover-increase-verbosity-font-family: 'codicon';
    --vscode-icon-hover-decrease-verbosity-content: '\eb3b';
    --vscode-icon-hover-decrease-verbosity-font-family: 'codicon';
    --vscode-icon-find-collapsed-content: '\eab6';
    --vscode-icon-find-collapsed-font-family: 'codicon';
    --vscode-icon-find-expanded-content: '\eab4';
    --vscode-icon-find-expanded-font-family: 'codicon';
    --vscode-icon-find-selection-content: '\eb85';
    --vscode-icon-find-selection-font-family: 'codicon';
    --vscode-icon-find-replace-content: '\eb3d';
    --vscode-icon-find-replace-font-family: 'codicon';
    --vscode-icon-find-replace-all-content: '\eb3c';
    --vscode-icon-find-replace-all-font-family: 'codicon';
    --vscode-icon-find-previous-match-content: '\eaa1';
    --vscode-icon-find-previous-match-font-family: 'codicon';
    --vscode-icon-find-next-match-content: '\ea9a';
    --vscode-icon-find-next-match-font-family: 'codicon';
    --vscode-icon-marker-navigation-next-content: '\ea9a';
    --vscode-icon-marker-navigation-next-font-family: 'codicon';
    --vscode-icon-marker-navigation-previous-content: '\eaa1';
    --vscode-icon-marker-navigation-previous-font-family: 'codicon';
    --vscode-icon-parameter-hints-next-content: '\eab4';
    --vscode-icon-parameter-hints-next-font-family: 'codicon';
    --vscode-icon-parameter-hints-previous-content: '\eab7';
    --vscode-icon-parameter-hints-previous-font-family: 'codicon';
    --vscode-icon-extensions-warning-message-content: '\ea6c';
    --vscode-icon-extensions-warning-message-font-family: 'codicon';
    --vscode-icon-default-view-icon-content: '\eb7f';
    --vscode-icon-default-view-icon-font-family: 'codicon';
    --vscode-icon-view-pane-container-expanded-content: '\eab4';
    --vscode-icon-view-pane-container-expanded-font-family: 'codicon';
    --vscode-icon-view-pane-container-collapsed-content: '\eab6';
    --vscode-icon-view-pane-container-collapsed-font-family: 'codicon';
    --vscode-icon-breadcrumb-separator-content: '\eab6';
    --vscode-icon-breadcrumb-separator-font-family: 'codicon';
    --vscode-icon-chat-editor-label-icon-content: '\eac7';
    --vscode-icon-chat-editor-label-icon-font-family: 'codicon';
    --vscode-icon-multi-diff-editor-label-icon-content: '\ec23';
    --vscode-icon-multi-diff-editor-label-icon-font-family: 'codicon';
    --vscode-icon-review-comment-collapse-content: '\eab7';
    --vscode-icon-review-comment-collapse-font-family: 'codicon';
    --vscode-icon-comments-view-icon-content: '\eac7';
    --vscode-icon-comments-view-icon-font-family: 'codicon';
    --vscode-icon-auxiliarybar-right-layout-icon-content: '\ebf4';
    --vscode-icon-auxiliarybar-right-layout-icon-font-family: 'codicon';
    --vscode-icon-auxiliarybar-right-off-layout-icon-content: '\ec00';
    --vscode-icon-auxiliarybar-right-off-layout-icon-font-family: 'codicon';
    --vscode-icon-auxiliarybar-left-layout-icon-content: '\ebf3';
    --vscode-icon-auxiliarybar-left-layout-icon-font-family: 'codicon';
    --vscode-icon-auxiliarybar-left-off-layout-icon-content: '\ec02';
    --vscode-icon-auxiliarybar-left-off-layout-icon-font-family: 'codicon';
    --vscode-icon-panel-maximize-content: '\eab7';
    --vscode-icon-panel-maximize-font-family: 'codicon';
    --vscode-icon-panel-restore-content: '\eab4';
    --vscode-icon-panel-restore-font-family: 'codicon';
    --vscode-icon-panel-close-content: '\ea76';
    --vscode-icon-panel-close-font-family: 'codicon';
    --vscode-icon-panel-layout-icon-content: '\ebf2';
    --vscode-icon-panel-layout-icon-font-family: 'codicon';
    --vscode-icon-panel-layout-icon-off-content: '\ec01';
    --vscode-icon-panel-layout-icon-off-font-family: 'codicon';
    --vscode-icon-menuBar-content: '\ebf6';
    --vscode-icon-menuBar-font-family: 'codicon';
    --vscode-icon-activity-bar-left-content: '\ebec';
    --vscode-icon-activity-bar-left-font-family: 'codicon';
    --vscode-icon-activity-bar-right-content: '\ebed';
    --vscode-icon-activity-bar-right-font-family: 'codicon';
    --vscode-icon-panel-left-content: '\ebf3';
    --vscode-icon-panel-left-font-family: 'codicon';
    --vscode-icon-panel-left-off-content: '\ec02';
    --vscode-icon-panel-left-off-font-family: 'codicon';
    --vscode-icon-panel-right-content: '\ebf4';
    --vscode-icon-panel-right-font-family: 'codicon';
    --vscode-icon-panel-right-off-content: '\ec00';
    --vscode-icon-panel-right-off-font-family: 'codicon';
    --vscode-icon-panel-bottom-content: '\ebf2';
    --vscode-icon-panel-bottom-font-family: 'codicon';
    --vscode-icon-statusBar-content: '\ebf5';
    --vscode-icon-statusBar-font-family: 'codicon';
    --vscode-icon-panel-align-left-content: '\ebee';
    --vscode-icon-panel-align-left-font-family: 'codicon';
    --vscode-icon-panel-align-right-content: '\ebf1';
    --vscode-icon-panel-align-right-font-family: 'codicon';
    --vscode-icon-panel-align-center-content: '\ebef';
    --vscode-icon-panel-align-center-font-family: 'codicon';
    --vscode-icon-panel-align-justify-content: '\ebf0';
    --vscode-icon-panel-align-justify-font-family: 'codicon';
    --vscode-icon-fullscreen-content: '\eb4c';
    --vscode-icon-fullscreen-font-family: 'codicon';
    --vscode-icon-centerLayoutIcon-content: '\ebf7';
    --vscode-icon-centerLayoutIcon-font-family: 'codicon';
    --vscode-icon-zenMode-content: '\ebf8';
    --vscode-icon-zenMode-font-family: 'codicon';
    --vscode-icon-configure-layout-icon-content: '\ebeb';
    --vscode-icon-configure-layout-icon-font-family: 'codicon';
    --vscode-icon-settings-view-bar-icon-content: '\eb51';
    --vscode-icon-settings-view-bar-icon-font-family: 'codicon';
    --vscode-icon-accounts-view-bar-icon-content: '\eb99';
    --vscode-icon-accounts-view-bar-icon-font-family: 'codicon';
    color-scheme: dark;
    border-width: 0;
    border-style: solid;
    border-color: hsl(var(--alpha-400));
    --tw-border-spacing-x: 0;
    --tw-border-spacing-y: 0;
    --tw-translate-x: 0;
    --tw-translate-y: 0;
    --tw-rotate: 0;
    --tw-skew-x: 0;
    --tw-skew-y: 0;
    --tw-scale-x: 1;
    --tw-scale-y: 1;
    --tw-pan-x: ;
    --tw-pan-y: ;
    --tw-pinch-zoom: ;
    --tw-scroll-snap-strictness: proximity;
    --tw-gradient-from-position: ;
    --tw-gradient-via-position: ;
    --tw-gradient-to-position: ;
    --tw-ordinal: ;
    --tw-slashed-zero: ;
    --tw-numeric-figure: ;
    --tw-numeric-spacing: ;
    --tw-numeric-fraction: ;
    --tw-ring-inset: ;
    --tw-ring-offset-width: 0px;
    --tw-ring-offset-color: #fff;
    --tw-ring-color: rgb(59 130 246/0.5);
    --tw-ring-offset-shadow: 0 0 #0000;
    --tw-ring-shadow: 0 0 #0000;
    --tw-shadow: 0 0 #0000;
    --tw-shadow-colored: 0 0 #0000;
    --tw-blur: ;
    --tw-brightness: ;
    --tw-contrast: ;
    --tw-grayscale: ;
    --tw-hue-rotate: ;
    --tw-invert: ;
    --tw-saturate: ;
    --tw-sepia: ;
    --tw-drop-shadow: ;
    --tw-backdrop-blur: ;
    --tw-backdrop-brightness: ;
    --tw-backdrop-contrast: ;
    --tw-backdrop-grayscale: ;
    --tw-backdrop-hue-rotate: ;
    --tw-backdrop-invert: ;
    --tw-backdrop-opacity: ;
    --tw-backdrop-saturate: ;
    --tw-backdrop-sepia: ;
    --tw-contain-size: ;
    --tw-contain-layout: ;
    --tw-contain-paint: ;
    --tw-contain-style: ;
    scrollbar-width: thin;
    scrollbar-color: hsl(var(--gray-300)) transparent;
    font-feature-settings: "zero";
    box-sizing: border-box;
    line-height: inherit;
    font-synthesis: none;
    counter-reset: katexEqnNo mmlEqnNo;
    position: relative;
    font-size: 100%;
    min-height: 100%;
    max-width: 100vw;
    margin: 0;
    text-rendering: optimizeLegibility;
    background-color: var(--geist-background);
    scroll-padding-top: var(--header-height);
    text-size-adjust: 100%;
    font-family: var(--font-geist-sans),ui-sans-serif,system-ui,sans-serif,"Apple Color Emoji","Segoe UI Emoji","Segoe UI Symbol","Noto Color Emoji";
    color: hsl(var(--gray-900));
    -webkit-font-smoothing: antialiased;
    --font-geist-sans: "GeistSans","GeistSans Fallback";
    --font-geist-mono: "GeistMono",ui-monospace,SFMono-Regular,Roboto Mono,Menlo,Monaco,Liberation Mono,DejaVu Sans Mono,Courier New,monospace;
    --font-lora: "Lora","Lora Fallback";
'''


My files you will find files adjusted before for the main page and adjusted colors and there is files that didn't adjsuted.

<my_files>

### frontend\tailwind.config.js:-
'''
/** @type {import('tailwindcss').Config} */
import { heroui } from "@heroui/react";
import typography from "@tailwindcss/typography";
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        'background-subtle': 'hsl(var(--background-subtle))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        gray: {
          100: '#f7fafc',
          200: '#edf2f7',
          300: '#e2e8f0',
          400: '#cbd5e0',
          500: '#a0aec0',
          600: '#718096',
          700: '#4a5568',
          800: '#2d3748',
          900: '#1a202c',
        },
      },
      borderRadius: {
        lg: `var(--radius)`,
        md: `calc(var(--radius) - 2px)`,
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  darkMode: "class",
  plugins: [
    heroui(),
    typography,
  ],
};
'''
### frontend\src\tailwind.css:-
'''
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 240 10% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 240 10% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 240 10% 3.9%;
    --primary: 240 5.9% 10%;
    --primary-foreground: 0 0% 98%;
    --secondary: 240 4.8% 95.9%;
    --secondary-foreground: 240 5.9% 10%;
    --muted: 240 4.8% 95.9%;
    --muted-foreground: 240 3.8% 46.1%;
    --accent: 240 4.8% 95.9%;
    --accent-foreground: 240 5.9% 10%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 5.9% 90%;
    --input: 240 5.9% 90%;
    --ring: 240 10% 3.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 240 3% 6%;
    --foreground: 0 0% 98%;
    --card: 240 10% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 240 10% 3.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 0 0% 98%;
    --primary-foreground: 240 5.9% 10%;
    --secondary: 240 3.7% 15.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 0%;
    --muted-foreground: 240 5% 64.9%;
    --accent: 240 3.7% 15.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 3.7% 15.9%;
    --input: 240 3.7% 15.9%;
    --ring: 240 4.9% 83.9%;
    --background-subtle: 240 3% 8%;
  }
}
'''
### :-
'''
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-muted text-foreground;
  }
}

code {
  font-family:
    source-code-pro, Menlo, Monaco, Consolas, "Courier New", monospace;
}

.markdown-body code {
  padding: 0.2em 0.4em;
  margin: 0;
  font-size: 85%;
  white-space: break-spaces;
  background-color: hsl(var(--secondary));
  border-radius: 4px;
  color: hsl(var(--secondary-foreground));
  border: 1px solid hsl(var(--border));
  letter-spacing: -0.2px;
}

.markdown-body pre code {
  padding: 0;
  background-color: inherit;
}

.markdown-body {
  white-space: pre-wrap; /* Handles line breaks */
}

.markdown-body th {
  text-align: left;
}

.markdown-body th,
.markdown-body td {
  padding: 0.1rem 1rem;
}
'''
### frontend\src\routes\_oh.app\route.tsx:-
'''
// Path: frontend/src/routes/_oh.app/route.tsx
import { useDisclosure } from "@heroui/react";
import React from "react";
import { Outlet, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { FaServer } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import {
  ConversationProvider,
  useConversation,
} from "#/context/conversation-context";
import { Controls } from "#/components/features/controls/controls";
import { clearMessages, addUserMessage } from "#/state/chat-slice";
import { clearTerminal } from "#/state/command-slice";
import { useEffectOnce } from "#/hooks/use-effect-once";
import CodeIcon from "#/icons/code.svg?react";
import GlobeIcon from "#/icons/globe.svg?react";
import ListIcon from "#/icons/list-type-number.svg?react";
import { clearJupyter } from "#/state/jupyter-slice";
import { FilesProvider } from "#/context/files";
import { ChatInterface } from "../../components/features/chat/chat-interface";
import { WsClientProvider } from "#/context/ws-client-provider";
import { EventHandler } from "./event-handler";
import { useConversationConfig } from "#/hooks/query/use-conversation-config";
import { Container } from "#/components/layout/container";
import {
  Orientation,
  ResizablePanel,
} from "#/components/layout/resizable-panel";
import Security from "#/components/shared/modals/security/security";
import { useEndSession } from "#/hooks/use-end-session";
import { useUserConversation } from "#/hooks/query/use-user-conversation";
import { ServedAppLabel } from "#/components/layout/served-app-label";
import { TerminalStatusLabel } from "#/components/features/terminal/terminal-status-label";
import { useSettings } from "#/hooks/query/use-settings";
import { clearFiles, clearInitialPrompt } from "#/state/initial-query-slice";
import { RootState } from "#/store";
import { displayErrorToast } from "#/utils/custom-toast-handlers";
import { useAuth } from "#/context/auth-context"; // Import the auth context

function AppContent() {
  useConversationConfig();
  const { t } = useTranslation();
  const { data: settings } = useSettings();
  const { conversationId } = useConversation();
  const { data: conversation, isFetched } = useUserConversation(
    conversationId || null,
  );
  const { initialPrompt, files } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const dispatch = useDispatch();
  const endSession = useEndSession();
  const navigate = useNavigate();

  // Get authentication state and user information
  const { user, isLoading: isAuthLoading } = useAuth();

  const [width, setWidth] = React.useState(window.innerWidth);

  const secrets = React.useMemo(
    // secrets to filter go here
    () => [].filter((secret) => secret !== null),
    [],
  );

  const Terminal = React.useMemo(
    () => React.lazy(() => import("#/components/features/terminal/terminal")),
    [],
  );

  // Check authentication and redirect if needed
  React.useEffect(() => {
    if (!isAuthLoading && !user) {
      console.info("User not authenticated, redirecting to home page");
      displayErrorToast("Please sign in to access this page");
      navigate("/");
    }
  }, [user, isAuthLoading, navigate]);

  React.useEffect(() => {
    if (isFetched && !conversation) {
      displayErrorToast(
        "This conversation does not exist, or you do not have permission to access it.",
      );
      endSession();
    }
  }, [conversation, isFetched]);

  React.useEffect(() => {
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
    if (conversationId && (initialPrompt || files.length > 0)) {
      dispatch(
        addUserMessage({
          content: initialPrompt || "",
          imageUrls: files || [],
          timestamp: new Date().toISOString(),
          pending: true,
        }),
      );
      dispatch(clearInitialPrompt());
      dispatch(clearFiles());
    }
  }, [conversationId]);

  useEffectOnce(() => {
    dispatch(clearMessages());
    dispatch(clearTerminal());
    dispatch(clearJupyter());
  });

  function handleResize() {
    setWidth(window.innerWidth);
  }

  React.useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const {
    isOpen: securityModalIsOpen,
    onOpen: onSecurityModalOpen,
    onOpenChange: onSecurityModalOpenChange,
  } = useDisclosure();

  function renderMain() {
    if (width <= 640) {
      return (
        <div className="rounded-xl overflow-hidden border border-neutral-600 w-full">
          <ChatInterface />
        </div>
      );
    }
    return (
      <ResizablePanel
        orientation={Orientation.HORIZONTAL}
        className="grow h-full min-h-0 min-w-0"
        initialSize={500}
        firstClassName="rounded-xl overflow-hidden border border-neutral-600 bg-base-secondary"
        secondClassName="flex flex-col overflow-hidden"
        firstChild={<ChatInterface />}
        secondChild={
          <ResizablePanel
            orientation={Orientation.VERTICAL}
            className="grow h-full min-h-0 min-w-0"
            initialSize={500}
            firstClassName="rounded-xl overflow-hidden border border-neutral-600"
            secondClassName="flex flex-col overflow-hidden"
            firstChild={
              <Container
                className="h-full"
                labels={[
                  {
                    label: t(I18nKey.WORKSPACE$TITLE),
                    to: "",
                    icon: <CodeIcon />,
                  },
                  { label: "Jupyter", to: "jupyter", icon: <ListIcon /> },
                  {
                    label: <ServedAppLabel />,
                    to: "served",
                    icon: <FaServer />,
                  },
                  {
                    label: (
                      <div className="flex items-center gap-1">
                        {t(I18nKey.BROWSER$TITLE)}
                      </div>
                    ),
                    to: "browser",
                    icon: <GlobeIcon />,
                  },
                ]}
              >
                <FilesProvider>
                  <Outlet />
                </FilesProvider>
              </Container>
            }
            secondChild={
              <Container
                className="h-full overflow-scroll"
                label={<TerminalStatusLabel />}
              >
                {/* Terminal uses some API that is not compatible in a server-environment. For this reason, we lazy load it to ensure
                 * that it loads only in the client-side. */}
                <React.Suspense fallback={<div className="h-full" />}>
                  <Terminal secrets={secrets} />
                </React.Suspense>
              </Container>
            }
          />
        }
      />
    );
  }

  // If authentication is loading, show a loading state
  if (isAuthLoading) {
    return <div>Loading...</div>;
  }

  // If user is not authenticated, don't render the app content
  // (the redirect will happen from the useEffect)
  if (!user) {
    return null;
  }

  // Pass the user ID to the WebSocket provider
  return (
    <WsClientProvider conversationId={conversationId} userId={user.id}>
      <EventHandler>
        <div data-testid="app-route" className="flex flex-col h-full gap-3">
          <div className="flex h-full overflow-auto">{renderMain()}</div>

          <Controls
            setSecurityOpen={onSecurityModalOpen}
            showSecurityLock={!!settings?.SECURITY_ANALYZER}
          />
          {settings && (
            <Security
              isOpen={securityModalIsOpen}
              onOpenChange={onSecurityModalOpenChange}
              securityAnalyzer={settings.SECURITY_ANALYZER}
            />
          )}
        </div>
      </EventHandler>
    </WsClientProvider>
  );
}

function App() {
  return (
    <ConversationProvider>
      <AppContent />
    </ConversationProvider>
  );
}

export default App;

'''
### frontend\src\components\features\chat\chat-interface.tsx:-
'''
import { useDispatch, useSelector } from "react-redux";
import React from "react";
import posthog from "posthog-js";
import { useParams } from "react-router";
import { convertImageToBase64 } from "#/utils/convert-image-to-base-64";
import { TrajectoryActions } from "../trajectory/trajectory-actions";
import { createChatMessage } from "#/services/chat-service";
import { InteractiveChatBox } from "./interactive-chat-box";
import { addUserMessage } from "#/state/chat-slice";
import { RootState } from "#/store";
import { AgentState } from "#/types/agent-state";
import { generateAgentStateChangeEvent } from "#/services/agent-state-service";
import { FeedbackModal } from "../feedback/feedback-modal";
import { useScrollToBottom } from "#/hooks/use-scroll-to-bottom";
import { TypingIndicator } from "./typing-indicator";
import { useWsClient } from "#/context/ws-client-provider";
import { Messages } from "./messages";
import { ChatSuggestions } from "./chat-suggestions";
import { ActionSuggestions } from "./action-suggestions";

import { ScrollToBottomButton } from "#/components/shared/buttons/scroll-to-bottom-button";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useGetTrajectory } from "#/hooks/mutation/use-get-trajectory";
import { downloadTrajectory } from "#/utils/download-trajectory";
import { displayErrorToast } from "#/utils/custom-toast-handlers";

function getEntryPoint(
  hasRepository: boolean | null,
  hasImportedProjectZip: boolean | null,
): string {
  if (hasRepository) return "github";
  if (hasImportedProjectZip) return "zip";
  return "direct";
}

export function ChatInterface() {
  const { send, isLoadingMessages } = useWsClient();
  const dispatch = useDispatch();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const { scrollDomToBottom, onChatBodyScroll, hitBottom } =
    useScrollToBottom(scrollRef);

  const { messages } = useSelector((state: RootState) => state.chat);
  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const [feedbackPolarity, setFeedbackPolarity] = React.useState<
    "positive" | "negative"
  >("positive");
  const [feedbackModalIsOpen, setFeedbackModalIsOpen] = React.useState(false);
  const [messageToSend, setMessageToSend] = React.useState<string | null>(null);
  const { selectedRepository, importedProjectZip } = useSelector(
    (state: RootState) => state.initialQuery,
  );
  const params = useParams();
  const { mutate: getTrajectory } = useGetTrajectory();

  const handleSendMessage = async (content: string, files: File[]) => {
    if (messages.length === 0) {
      posthog.capture("initial_query_submitted", {
        entry_point: getEntryPoint(
          selectedRepository !== null,
          importedProjectZip !== null,
        ),
        query_character_length: content.length,
        uploaded_zip_size: importedProjectZip?.length,
      });
    } else {
      posthog.capture("user_message_sent", {
        session_message_count: messages.length,
        current_message_length: content.length,
      });
    }
    const promises = files.map((file) => convertImageToBase64(file));
    const imageUrls = await Promise.all(promises);

    const timestamp = new Date().toISOString();
    const pending = true;
    dispatch(addUserMessage({ content, imageUrls, timestamp, pending }));
    send(createChatMessage(content, imageUrls, timestamp));
    setMessageToSend(null);
  };

  const handleStop = () => {
    posthog.capture("stop_button_clicked");
    send(generateAgentStateChangeEvent(AgentState.STOPPED));
  };

  const onClickShareFeedbackActionButton = async (
    polarity: "positive" | "negative",
  ) => {
    setFeedbackModalIsOpen(true);
    setFeedbackPolarity(polarity);
  };

  const onClickExportTrajectoryButton = () => {
    if (!params.conversationId) {
      displayErrorToast("ConversationId unknown, cannot download trajectory");
      return;
    }

    getTrajectory(params.conversationId, {
      onSuccess: async (data) => {
        await downloadTrajectory(
          params.conversationId ?? "unknown",
          data.trajectory,
        );
      },
      onError: (error) => {
        displayErrorToast(error.message);
      },
    });
  };

  const isWaitingForUserInput =
    curAgentState === AgentState.AWAITING_USER_INPUT ||
    curAgentState === AgentState.FINISHED;

  return (
    <div className="h-full flex flex-col justify-between">
      {messages.length === 0 && (
        <ChatSuggestions onSuggestionsClick={setMessageToSend} />
      )}

      <div
        ref={scrollRef}
        onScroll={(e) => onChatBodyScroll(e.currentTarget)}
        className="flex flex-col grow overflow-y-auto overflow-x-hidden px-4 pt-4 gap-2"
      >
        {isLoadingMessages && (
          <div className="flex justify-center">
            <LoadingSpinner size="small" />
          </div>
        )}

        {!isLoadingMessages && (
          <Messages
            messages={messages}
            isAwaitingUserConfirmation={
              curAgentState === AgentState.AWAITING_USER_CONFIRMATION
            }
          />
        )}

        {isWaitingForUserInput && (
          <ActionSuggestions
            onSuggestionsClick={(value) => handleSendMessage(value, [])}
          />
        )}
      </div>

      <div className="flex flex-col gap-[6px] px-4 pb-4">
        <div className="flex justify-between relative">
          <TrajectoryActions
            onPositiveFeedback={() =>
              onClickShareFeedbackActionButton("positive")
            }
            onNegativeFeedback={() =>
              onClickShareFeedbackActionButton("negative")
            }
            onExportTrajectory={() => onClickExportTrajectoryButton()}
          />

          <div className="absolute left-1/2 transform -translate-x-1/2 bottom-0">
            {curAgentState === AgentState.RUNNING && <TypingIndicator />}
          </div>

          {!hitBottom && <ScrollToBottomButton onClick={scrollDomToBottom} />}
        </div>

        <InteractiveChatBox
          onSubmit={handleSendMessage}
          onStop={handleStop}
          isDisabled={
            curAgentState === AgentState.LOADING ||
            curAgentState === AgentState.AWAITING_USER_CONFIRMATION
          }
          mode={curAgentState === AgentState.RUNNING ? "stop" : "submit"}
          value={messageToSend ?? undefined}
          onChange={setMessageToSend}
        />
      </div>

      <FeedbackModal
        isOpen={feedbackModalIsOpen}
        onClose={() => setFeedbackModalIsOpen(false)}
        polarity={feedbackPolarity}
      />
    </div>
  );
}

'''
### frontend\src\components\features\chat\action-suggestions.tsx:-
'''

'''
### /* FILE STATUS: COMPLETE
 * Path: frontend/src/components/features/chat/action-suggestions.tsx
 * Action: UPDATE
 * Changes: [Updated useAuth import path][Changed githubTokenIsSet check to user check]
 */

import posthog from "posthog-js";
import React from "react";
import { useSelector } from "react-redux";
import { SuggestionItem } from "#/components/features/suggestions/suggestion-item";
import type { RootState } from "#/store";
import { useAuth } from "#/context/auth-context";

interface ActionSuggestionsProps {
  onSuggestionsClick: (value: string) => void;
}

export function ActionSuggestions({
  onSuggestionsClick,
}: ActionSuggestionsProps) {
  const { user } = useAuth();
  const { selectedRepository } = useSelector(
    (state: RootState) => state.initialQuery,
  );

  const [hasPullRequest, setHasPullRequest] = React.useState(false);

  // Check if the user is authenticated and has GitHub connected
  const isGitHubConnected = !!user && !!user.user_metadata?.avatar_url;

  return (
    <div className="flex flex-col gap-2 mb-2">
      {isGitHubConnected && selectedRepository && (
        <div className="flex flex-row gap-2 justify-center w-full">
          {!hasPullRequest ? (
            <>
              <SuggestionItem
                suggestion={{
                  label: "Push to Branch",
                  value:
                    "Please push the changes to a remote branch on GitHub, but do NOT create a pull request. Please use the exact SAME branch name as the one you are currently on.",
                }}
                onClick={(value) => {
                  posthog.capture("push_to_branch_button_clicked");
                  onSuggestionsClick(value);
                }}
              />
              <SuggestionItem
                suggestion={{
                  label: "Push & Create PR",
                  value:
                    "Please push the changes to GitHub and open a pull request. Please create a meaningful branch name that describes the changes.",
                }}
                onClick={(value) => {
                  posthog.capture("create_pr_button_clicked");
                  onSuggestionsClick(value);
                  setHasPullRequest(true);
                }}
              />
            </>
          ) : (
            <SuggestionItem
              suggestion={{
                label: "Push changes to PR",
                value:
                  "Please push the latest changes to the existing pull request.",
              }}
              onClick={(value) => {
                posthog.capture("push_to_pr_button_clicked");
                onSuggestionsClick(value);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
:-
'''

'''
### frontend\src\components\features\chat\chat-input.tsx:-
'''
import React from "react";
import TextareaAutosize from "react-textarea-autosize";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import { cn } from "#/utils/utils";

interface ChatInputProps {
  name?: string;
  disabled?: boolean;
  value?: string;
  maxRows?: number;
  onSubmit: (message: string) => void;
  onChange?: (message: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onImagePaste?: (files: File[]) => void;
  className?: React.HTMLAttributes<HTMLDivElement>["className"];
  isAuthenticated?: boolean; // New prop for auth status
}

export function ChatInput({
  name,
  disabled,
  value,
  maxRows = 15,
  onSubmit,
  onChange,
  onFocus,
  onBlur,
  onImagePaste,
  className,
  isAuthenticated = true, // Default to true for backwards compatibility
}: ChatInputProps) {
  const { t } = useTranslation();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const [isDraggingOver, setIsDraggingOver] = React.useState(false);

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    // Only handle paste if we have an image paste handler, are authenticated, and there are files
    if (onImagePaste && isAuthenticated && event.clipboardData.files.length > 0) {
      const files = Array.from(event.clipboardData.files).filter((file) =>
        file.type.startsWith("image/"),
      );
      // Only prevent default if we found image files to handle
      if (files.length > 0) {
        event.preventDefault();
        onImagePaste(files);
      }
    }
    // For text paste, let the default behavior handle it
  };

  const handleDragOver = (event: React.DragEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    if (isAuthenticated && event.dataTransfer.types.includes("Files")) {
      setIsDraggingOver(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    setIsDraggingOver(false);
    if (onImagePaste && isAuthenticated && event.dataTransfer.files.length > 0) {
      const files = Array.from(event.dataTransfer.files).filter((file) =>
        file.type.startsWith("image/"),
      );
      if (files.length > 0) {
        onImagePaste(files);
      }
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !disabled &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      onSubmit(value || "");
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(event.target.value);
  };

  return (
    <div
      data-testid="chat-input"
      className="flex items-end justify-end grow gap-1 min-h-6 w-full"
    >
      <TextareaAutosize
        ref={textareaRef}
        name={name}
        placeholder={
          isAuthenticated 
            ? t(I18nKey.SUGGESTIONS$WHAT_TO_BUILD)
            : "Sign in to start building..."
        }
        onKeyDown={handleKeyPress}
        onChange={handleChange}
        onFocus={onFocus}
        onBlur={onBlur}
        onPaste={handlePaste}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        value={value}
        minRows={1}
        maxRows={maxRows}
        data-dragging-over={isDraggingOver}
        className={cn(
          "resize-none w-full flex-1 bg-transparent p-3 text-base outline-none ring-0 placeholder:text-muted-foreground",
          "transition-all duration-200 ease-in-out",
          isDraggingOver && isAuthenticated
            ? "bg-accent rounded-lg"
            : "bg-transparent",
          !isAuthenticated && "cursor-pointer", // Visual hint for unauthenticated users
          className,
        )}
      />
    </div>
  );
}
'''
### frontend\src\components\features\chat\chat-message.tsx:-
'''
import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { code } from "../markdown/code";
import { cn } from "#/utils/utils";
import { ul, ol } from "../markdown/list";
import { CopyToClipboardButton } from "#/components/shared/buttons/copy-to-clipboard-button";
import { anchor } from "../markdown/anchor";

interface ChatMessageProps {
  type: "user" | "assistant";
  message: string;
}

export function ChatMessage({
  type,
  message,
  children,
}: React.PropsWithChildren<ChatMessageProps>) {
  const [isHovering, setIsHovering] = React.useState(false);
  const [isCopy, setIsCopy] = React.useState(false);

  const handleCopyToClipboard = async () => {
    await navigator.clipboard.writeText(message);
    setIsCopy(true);
  };

  React.useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (isCopy) {
      timeout = setTimeout(() => {
        setIsCopy(false);
      }, 2000);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [isCopy]);

  return (
    <article
      data-testid={`${type}-message`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={cn(
        "rounded-xl relative",
        "flex flex-col gap-2",
        type === "user" && " max-w-[305px] p-4 bg-tertiary self-end",
        type === "assistant" && "mt-6 max-w-full bg-tranparent",
      )}
    >
      <CopyToClipboardButton
        isHidden={!isHovering}
        isDisabled={isCopy}
        onClick={handleCopyToClipboard}
        mode={isCopy ? "copied" : "copy"}
      />
      <div className="text-sm overflow-auto break-words">
        <Markdown
          components={{
            code,
            ul,
            ol,
            a: anchor,
          }}
          remarkPlugins={[remarkGfm]}
        >
          {message}
        </Markdown>
      </div>
      {children}
    </article>
  );
}

'''
### frontend\src\components\features\chat\chat-suggestions.tsx:-
'''
import { useTranslation } from "react-i18next";
import { Suggestions } from "#/components/features/suggestions/suggestions";
import { I18nKey } from "#/i18n/declaration";
import BuildIt from "#/icons/build-it.svg?react";
import { SUGGESTIONS } from "#/utils/suggestions";

interface ChatSuggestionsProps {
  onSuggestionsClick: (value: string) => void;
}

export function ChatSuggestions({ onSuggestionsClick }: ChatSuggestionsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-6 h-full px-4 items-center justify-center">
      <div className="flex flex-col items-center p-4 bg-tertiary rounded-xl w-full">
        <BuildIt width={45} height={54} />
        <span className="font-semibold text-[20px] leading-6 -tracking-[0.01em] gap-1">
          {t(I18nKey.LANDING$TITLE)}
        </span>
      </div>
      <Suggestions
        suggestions={Object.entries(SUGGESTIONS.repo)
          .slice(0, 4)
          .map(([label, value]) => ({
            label,
            value,
          }))}
        onSuggestionClick={onSuggestionsClick}
      />
    </div>
  );
}

'''
### frontend\src\components\features\chat\expandable-message.tsx:-
'''
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "react-router";
import { code } from "../markdown/code";
import { ol, ul } from "../markdown/list";
import ArrowUp from "#/icons/angle-up-solid.svg?react";
import ArrowDown from "#/icons/angle-down-solid.svg?react";
import CheckCircle from "#/icons/check-circle-solid.svg?react";
import XCircle from "#/icons/x-circle-solid.svg?react";
import { cn } from "#/utils/utils";
import { useConfig } from "#/hooks/query/use-config";

interface ExpandableMessageProps {
  id?: string;
  message: string;
  type: string;
  success?: boolean;
}

export function ExpandableMessage({
  id,
  message,
  type,
  success,
}: ExpandableMessageProps) {
  const { data: config } = useConfig();
  const { t, i18n } = useTranslation();
  const [showDetails, setShowDetails] = useState(true);
  const [headline, setHeadline] = useState("");
  const [details, setDetails] = useState(message);

  useEffect(() => {
    if (id && i18n.exists(id)) {
      setHeadline(t(id));
      setDetails(message);
      setShowDetails(false);
    }
  }, [id, message, i18n.language]);

  const statusIconClasses = "h-4 w-4 ml-2 inline";

  if (
    config?.FEATURE_FLAGS.ENABLE_BILLING &&
    config?.APP_MODE === "saas" &&
    id === "STATUS$ERROR_LLM_OUT_OF_CREDITS"
  ) {
    return (
      <div
        data-testid="out-of-credits"
        className="flex gap-2 items-center justify-start border-l-2 pl-2 my-2 py-2 border-danger"
      >
        <div className="text-sm w-full">
          <div className="font-bold text-danger">
            {t("STATUS$ERROR_LLM_OUT_OF_CREDITS")}
          </div>
          <Link
            className="mt-2 mb-2 w-full h-10 rounded flex items-center justify-center gap-2 bg-primary text-[#0D0F11]"
            to="/settings/billing"
          >
            {t("BILLING$CLICK_TO_TOP_UP")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex gap-2 items-center justify-start border-l-2 pl-2 my-2 py-2",
        type === "error" ? "border-danger" : "border-neutral-300",
      )}
    >
      <div className="text-sm w-full">
        <div className="flex flex-row justify-between items-center w-full">
          <span
            className={cn(
              headline ? "font-bold" : "",
              type === "error" ? "text-danger" : "text-neutral-300",
            )}
          >
            {headline && (
              <>
                {headline}
                <button
                  type="button"
                  onClick={() => setShowDetails(!showDetails)}
                  className="cursor-pointer text-left"
                >
                  {showDetails ? (
                    <ArrowUp
                      className={cn(
                        "h-4 w-4 ml-2 inline",
                        type === "error" ? "fill-danger" : "fill-neutral-300",
                      )}
                    />
                  ) : (
                    <ArrowDown
                      className={cn(
                        "h-4 w-4 ml-2 inline",
                        type === "error" ? "fill-danger" : "fill-neutral-300",
                      )}
                    />
                  )}
                </button>
              </>
            )}
          </span>
          {type === "action" && success !== undefined && (
            <span className="flex-shrink-0">
              {success ? (
                <CheckCircle
                  data-testid="status-icon"
                  className={cn(statusIconClasses, "fill-success")}
                />
              ) : (
                <XCircle
                  data-testid="status-icon"
                  className={cn(statusIconClasses, "fill-danger")}
                />
              )}
            </span>
          )}
        </div>
        {(!headline || showDetails) && (
          <div className="text-sm overflow-auto">
            <Markdown
              components={{
                code,
                ul,
                ol,
              }}
              remarkPlugins={[remarkGfm]}
            >
              {details}
            </Markdown>
          </div>
        )}
      </div>
    </div>
  );
}

'''
### frontend\src\components\features\chat\interactive-chat-box.tsx:-
'''
/* FILE STATUS: PARTIAL
 * Path: frontend/src/components/features/chat/interactive-chat-box.tsx
 * Action: UPDATE
 * Changes: [Added AuthPromptModal trigger for unauthenticated users]
 */
import React from "react";
import { ChatInput } from "./chat-input";
import { cn } from "#/utils/utils";
import { ImageCarousel } from "../images/image-carousel";
import { UploadImageInput } from "../images/upload-image-input";
import { useAuth } from "#/context/auth-context"; // Import useAuth
import { AuthPromptModal } from "#/components/features/auth/AuthPromptModal"; // Import the new modal
import { SubmitButton } from "#/components/shared/buttons/submit-button";
import { StopButton } from "#/components/shared/buttons/stop-button";

interface InteractiveChatBoxProps {
  isDisabled?: boolean;
  mode?: "stop" | "submit";
  onSubmit: (message: string, images: File[]) => void;
  onStop: () => void;
  value?: string;
  onChange?: (message: string) => void;
}

export function InteractiveChatBox({
  isDisabled,
  mode = "submit",
  onSubmit,
  onStop,
  value,
  onChange,
}: InteractiveChatBoxProps) {
  const [images, setImages] = React.useState<File[]>([]);
  const { user, isLoading: isAuthLoading } = useAuth(); // Get user and loading state
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false); // State for modal

  const handleUpload = (files: File[]) => {
    // Check auth before allowing upload
    if (!user && !isAuthLoading) {
      setIsAuthModalOpen(true);
      return;
    }
    setImages((prevImages) => [...prevImages, ...files]);
  };

  const handleRemoveImage = (index: number) => {
    setImages((prevImages) => {
      const newImages = [...prevImages];
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const handleSubmit = (message: string) => {
    // Check auth before submitting
    if (!user && !isAuthLoading) {
      setIsAuthModalOpen(true);
      return;
    }
    // Proceed with submission if authenticated
    onSubmit(message, images);
    setImages([]);
    if (message) {
      onChange?.("");
    }
  };

  // Handle stop separately, usually allowed even if not authenticated
  const handleStop = () => {
    onStop();
  };

  // Determine if the input/buttons should be disabled
  // Disable if auth is loading OR if explicitly disabled
  const effectiveDisabled = isAuthLoading || isDisabled;
  // The submit button itself inside ChatInput handles the auth check via handleSubmit wrapper

  return (
    <>
      <div
        data-testid="interactive-chat-box"
        className="flex flex-col gap-[10px]"
      >
        {images.length > 0 && (
          <ImageCarousel
            size="small"
            images={images.map((image) => URL.createObjectURL(image))}
            onRemove={handleRemoveImage}
          />
        )}

        <div
          className={cn(
            "flex items-end gap-1",
            "bg-background-subtle border border-border rounded-lg px-2",
            "transition-colors duration-200",
            "focus-within:border-ring",
            effectiveDisabled && "opacity-50 cursor-not-allowed", // Visual indication when disabled
          )}
        >
          {/* Pass disabled state to UploadImageInput */}
          <div className="py-[10px]">
            <UploadImageInput
              onUpload={handleUpload}
              disabled={effectiveDisabled}
            />
          </div>
          <ChatInput
            disabled={effectiveDisabled} // Pass effective disabled state
            onChange={onChange}
            onSubmit={handleSubmit} // Uses wrapped handleSubmit which checks auth
            value={value}
            onImagePaste={handleUpload} // Checks auth via handleUpload
            className="py-[10px]"
          />
          <div className="py-[10px]">
            {mode === "submit" ? (
              <SubmitButton isDisabled={effectiveDisabled} onClick={() => handleSubmit(value || "")} />
            ) : (
              <StopButton isDisabled={effectiveDisabled} onClick={handleStop} />
            )}
          </div>
        </div>
      </div>

      {/* Render the modal */}
      <AuthPromptModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
}
'''
### frontend\src\components\features\chat\messages.tsx:-
'''
import React from "react";
import type { Message } from "#/message";
import { ChatMessage } from "#/components/features/chat/chat-message";
import { ConfirmationButtons } from "#/components/shared/buttons/confirmation-buttons";
import { ImageCarousel } from "../images/image-carousel";
import { ExpandableMessage } from "./expandable-message";

interface MessagesProps {
  messages: Message[];
  isAwaitingUserConfirmation: boolean;
}

export const Messages: React.FC<MessagesProps> = React.memo(
  ({ messages, isAwaitingUserConfirmation }) =>
    messages.map((message, index) => {
      const shouldShowConfirmationButtons =
        messages.length - 1 === index &&
        message.sender === "assistant" &&
        isAwaitingUserConfirmation;

      if (message.type === "error" || message.type === "action") {
        return (
          <div key={index}>
            <ExpandableMessage
              type={message.type}
              id={message.translationID}
              message={message.content}
              success={message.success}
            />
            {shouldShowConfirmationButtons && <ConfirmationButtons />}
          </div>
        );
      }

      return (
        <ChatMessage
          key={index}
          type={message.sender}
          message={message.content}
        >
          {message.imageUrls && message.imageUrls.length > 0 && (
            <ImageCarousel size="small" images={message.imageUrls} />
          )}
          {shouldShowConfirmationButtons && <ConfirmationButtons />}
        </ChatMessage>
      );
    }),
);

Messages.displayName = "Messages";

'''
### frontend\src\components\features\chat\typing-indicator.tsx:-
'''
export function TypingIndicator() {
  return (
    <div className="flex items-center space-x-1.5 bg-tertiary px-3 py-1.5 rounded-full">
      <span
        className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-[bounce_0.5s_infinite] translate-y-[-2px]"
        style={{ animationDelay: "0ms" }}
      />
      <span
        className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-[bounce_0.5s_infinite] translate-y-[-2px]"
        style={{ animationDelay: "75ms" }}
      />
      <span
        className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-[bounce_0.5s_infinite] translate-y-[-2px]"
        style={{ animationDelay: "150ms" }}
      />
    </div>
  );
}

'''
### frontend\src\routes\_oh.app._index\route.tsx:-
'''
import React from "react";
import { useRouteError } from "react-router";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { FileExplorer } from "#/components/features/file-explorer/file-explorer";
import { useFiles } from "#/context/files";

export function ErrorBoundary() {
  const error = useRouteError();

  return (
    <div className="w-full h-full border border-danger rounded-b-xl flex flex-col items-center justify-center gap-2 bg-red-500/5">
      <h1 className="text-3xl font-bold">Oops! An error occurred!</h1>
      {error instanceof Error && <pre>{error.message}</pre>}
    </div>
  );
}

function getLanguageFromPath(path: string): string {
  const extension = path.split(".").pop()?.toLowerCase();
  switch (extension) {
    case "js":
    case "jsx":
      return "javascript";
    case "ts":
    case "tsx":
      return "typescript";
    case "py":
      return "python";
    case "html":
      return "html";
    case "css":
      return "css";
    case "json":
      return "json";
    case "md":
      return "markdown";
    case "yml":
    case "yaml":
      return "yaml";
    case "sh":
    case "bash":
      return "bash";
    case "dockerfile":
      return "dockerfile";
    case "rs":
      return "rust";
    case "go":
      return "go";
    case "java":
      return "java";
    case "cpp":
    case "cc":
    case "cxx":
      return "cpp";
    case "c":
      return "c";
    case "rb":
      return "ruby";
    case "php":
      return "php";
    case "sql":
      return "sql";
    default:
      return "text";
  }
}

function FileViewer() {
  const [fileExplorerIsOpen, setFileExplorerIsOpen] = React.useState(true);
  const { selectedPath, files } = useFiles();

  const toggleFileExplorer = () => {
    setFileExplorerIsOpen((prev) => !prev);
  };

  return (
    <div className="flex h-full bg-base-secondary relative">
      <FileExplorer isOpen={fileExplorerIsOpen} onToggle={toggleFileExplorer} />
      <div className="w-full h-full flex flex-col">
        {selectedPath && files[selectedPath] && (
          <div className="h-full w-full overflow-auto">
            <SyntaxHighlighter
              language={getLanguageFromPath(selectedPath)}
              style={vscDarkPlus}
              customStyle={{
                margin: 0,
                padding: "10px",
                height: "100%",
                background: "#171717",
                fontSize: "0.875rem",
                borderRadius: 0,
              }}
            >
              {files[selectedPath]}
            </SyntaxHighlighter>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileViewer;

'''
### frontend\src\components\features\file-explorer\file-explorer.tsx:-
'''
import React from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { RUNTIME_INACTIVE_STATES } from "#/types/agent-state";
import { ExplorerTree } from "#/components/features/file-explorer/explorer-tree";
import toast from "#/utils/toast";
import { RootState } from "#/store";
import { I18nKey } from "#/i18n/declaration";
import { useListFiles } from "#/hooks/query/use-list-files";
import { cn } from "#/utils/utils";
import { FileExplorerHeader } from "./file-explorer-header";
import { useVSCodeUrl } from "#/hooks/query/use-vscode-url";
import { BrandButton } from "../settings/brand-button";
import VSCodeIcon from "#/assets/vscode-alt.svg?react";

interface FileExplorerProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function FileExplorer({ isOpen, onToggle }: FileExplorerProps) {
  const { t } = useTranslation();

  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const { data: paths, refetch, error } = useListFiles();
  const { data: vscodeUrl } = useVSCodeUrl({
    enabled: !RUNTIME_INACTIVE_STATES.includes(curAgentState),
  });

  const handleOpenVSCode = () => {
    if (vscodeUrl?.vscode_url) {
      window.open(vscodeUrl.vscode_url, "_blank");
    } else if (vscodeUrl?.error) {
      toast.error(
        `open-vscode-error-${new Date().getTime()}`,
        t(I18nKey.EXPLORER$VSCODE_SWITCHING_ERROR_MESSAGE, {
          error: vscodeUrl.error,
        }),
      );
    }
  };

  const refreshWorkspace = () => {
    if (!RUNTIME_INACTIVE_STATES.includes(curAgentState)) {
      refetch();
    }
  };

  React.useEffect(() => {
    refreshWorkspace();
  }, [curAgentState]);

  return (
    <div data-testid="file-explorer" className="relative h-full">
      <div
        className={cn(
          "bg-base-secondary h-full border-r-1 border-r-neutral-600 flex flex-col",
          !isOpen ? "w-12" : "w-60",
        )}
      >
        <div className="flex flex-col relative h-full px-3 py-2 overflow-hidden">
          <FileExplorerHeader
            isOpen={isOpen}
            onToggle={onToggle}
            onRefreshWorkspace={refreshWorkspace}
          />
          {!error && (
            <div className="overflow-auto flex-grow min-h-0">
              <div style={{ display: !isOpen ? "none" : "block" }}>
                <ExplorerTree files={paths || []} />
              </div>
            </div>
          )}
          {error && (
            <div className="flex flex-col items-center justify-center h-full">
              <p className="text-neutral-300 text-sm">{error.message}</p>
            </div>
          )}
          {isOpen && (
            <BrandButton
              testId="open-vscode-button"
              type="button"
              variant="secondary"
              className="w-full text-content border-content"
              isDisabled={RUNTIME_INACTIVE_STATES.includes(curAgentState)}
              onClick={handleOpenVSCode}
              startContent={<VSCodeIcon width={20} height={20} />}
            >
              {t(I18nKey.VSCODE$OPEN)}
            </BrandButton>
          )}
        </div>
      </div>
    </div>
  );
}

'''
### frontend\src\components\features\file-explorer\explorer-tree.tsx:-
'''
import { useTranslation } from "react-i18next";
import TreeNode from "./tree-node";
import { I18nKey } from "#/i18n/declaration";

interface ExplorerTreeProps {
  files: string[] | null;
  defaultOpen?: boolean;
}

export function ExplorerTree({
  files,
  defaultOpen = false,
}: ExplorerTreeProps) {
  const { t } = useTranslation();
  if (!files?.length) {
    const message = !files
      ? I18nKey.EXPLORER$LOADING_WORKSPACE_MESSAGE
      : I18nKey.EXPLORER$EMPTY_WORKSPACE_MESSAGE;
    return <div className="text-sm text-gray-400 pt-4">{t(message)}</div>;
  }
  return (
    <div className="w-full h-full pt-[4px]">
      {files.map((file) => (
        <TreeNode key={file} path={file} defaultOpen={defaultOpen} />
      ))}
    </div>
  );
}

'''
### frontend\src\components\features\file-explorer\file-explorer-actions.tsx:-
'''
import { RefreshIconButton } from "#/components/shared/buttons/refresh-icon-button";
import { ToggleWorkspaceIconButton } from "#/components/shared/buttons/toggle-workspace-icon-button";
import { cn } from "#/utils/utils";

interface ExplorerActionsProps {
  onRefresh: () => void;
  toggleHidden: () => void;
  isHidden: boolean;
}

export function ExplorerActions({
  toggleHidden,
  onRefresh,
  isHidden,
}: ExplorerActionsProps) {
  return (
    <div
      className={cn(
        "flex h-[24px] items-center gap-1",
        isHidden ? "right-3" : "right-2",
      )}
    >
      {!isHidden && <RefreshIconButton onClick={onRefresh} />}

      <ToggleWorkspaceIconButton isHidden={isHidden} onClick={toggleHidden} />
    </div>
  );
}

'''
### frontend\src\components\features\file-explorer\file-explorer-header.tsx:-
'''
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import { cn } from "#/utils/utils";
import { ExplorerActions } from "./file-explorer-actions";

interface FileExplorerHeaderProps {
  isOpen: boolean;
  onToggle: () => void;
  onRefreshWorkspace: () => void;
}

export function FileExplorerHeader({
  isOpen,
  onToggle,
  onRefreshWorkspace,
}: FileExplorerHeaderProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        "sticky top-0 bg-base-secondary",
        "flex items-center",
        !isOpen ? "justify-center" : "justify-between",
      )}
    >
      {isOpen && (
        <div className="text-neutral-300 font-bold text-sm">
          {t(I18nKey.EXPLORER$LABEL_WORKSPACE)}
        </div>
      )}
      <ExplorerActions
        isHidden={!isOpen}
        toggleHidden={onToggle}
        onRefresh={onRefreshWorkspace}
      />
    </div>
  );
}

'''
### frontend\src\components\features\file-explorer\file-icon.tsx:-
'''
import { FaFile } from "react-icons/fa";
import { getExtension } from "#/utils/utils";
import { EXTENSION_ICON_MAP } from "../../extension-icon-map.constant";

interface FileIconProps {
  filename: string;
}

export function FileIcon({ filename }: FileIconProps) {
  const extension = getExtension(filename);
  return EXTENSION_ICON_MAP[extension] || <FaFile />;
}

'''
### frontend\src\components\features\file-explorer\filename.tsx:-
'''
import { FolderIcon } from "./folder-icon";
import { FileIcon } from "./file-icon";

interface FilenameProps {
  name: string;
  type: "folder" | "file";
  isOpen: boolean;
}

export function Filename({ name, type, isOpen }: FilenameProps) {
  return (
    <div className="cursor-pointer text-nowrap rounded-[5px] p-1 nowrap flex items-center gap-2 aria-selected:bg-neutral-600 aria-selected:text-white hover:text-white">
      <div className="flex-shrink-0">
        {type === "folder" && <FolderIcon isOpen={isOpen} />}
        {type === "file" && <FileIcon filename={name} />}
      </div>
      <div className="flex-grow">{name}</div>
    </div>
  );
}

'''
### frontend\src\components\features\file-explorer\folder-icon.tsx:-
'''
import { FaFolder, FaFolderOpen } from "react-icons/fa";

interface FolderIconProps {
  isOpen: boolean;
}

export function FolderIcon({ isOpen }: FolderIconProps) {
  return isOpen ? (
    <FaFolderOpen color="D9D3D0" className="icon" />
  ) : (
    <FaFolder color="D9D3D0" className="icon" />
  );
}

'''
### frontend\src\components\features\file-explorer\tree-node.tsx:-
'''
import React from "react";
import { useSelector } from "react-redux";

import { useFiles } from "#/context/files";
import { cn } from "#/utils/utils";
import { useListFiles } from "#/hooks/query/use-list-files";
import { useListFile } from "#/hooks/query/use-list-file";
import { Filename } from "./filename";
import { RootState } from "#/store";

interface TreeNodeProps {
  path: string;
  defaultOpen?: boolean;
}

function TreeNode({ path, defaultOpen = false }: TreeNodeProps) {
  const { setFileContent, setSelectedPath, files, selectedPath } = useFiles();
  const [isOpen, setIsOpen] = React.useState(defaultOpen);
  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const isDirectory = path.endsWith("/");

  const { data: paths } = useListFiles({
    path,
    enabled: isDirectory && isOpen,
  });

  const { data: fileContent, refetch } = useListFile({ path });

  React.useEffect(() => {
    if (fileContent) {
      if (fileContent !== files[path]) {
        setFileContent(path, fileContent);
      }
    }
  }, [fileContent, path]);

  React.useEffect(() => {
    if (selectedPath === path && !isDirectory) {
      refetch();
    }
  }, [curAgentState, selectedPath, path, isDirectory]);

  const fileParts = path.split("/");
  const filename =
    fileParts[fileParts.length - 1] || fileParts[fileParts.length - 2];

  const handleClick = async () => {
    if (isDirectory) setIsOpen((prev) => !prev);
    else {
      setSelectedPath(path);
      await refetch();
    }
  };

  return (
    <div
      className={cn(
        "text-sm text-neutral-400",
        path === selectedPath && "bg-gray-700",
      )}
    >
      <button
        type={isDirectory ? "button" : "submit"}
        name="file"
        value={path}
        onClick={handleClick}
        className="flex items-center justify-between w-full px-1"
      >
        <Filename
          name={filename}
          type={isDirectory ? "folder" : "file"}
          isOpen={isOpen}
        />
      </button>

      {isOpen && paths && (
        <div className="ml-5">
          {paths.map((child, index) => (
            <TreeNode key={index} path={child} />
          ))}
        </div>
      )}
    </div>
  );
}

export default React.memo(TreeNode);

'''
</my_files>