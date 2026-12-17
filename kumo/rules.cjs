// Deliberately small, auditable third-party list. Never block top-level navigation.
const domains=[
 'doubleclick.net','googlesyndication.com','googleadservices.com','adservice.google.com',
 'adsystem.com','amazon-adsystem.com','adnxs.com','adsrvr.org','adform.net','taboola.com',
 'outbrain.com','criteo.com','criteo.net','scorecardresearch.com','pubmatic.com',
 'rubiconproject.com','openx.net','casalemedia.com','moatads.com','quantserve.com',
 'google-analytics.com','mc.yandex.ru','mc.yandex.com','an.yandex.ru','hotjar.com',
 'clarity.ms','connect.facebook.net','pixel.wp.com','analytics.tiktok.com','ads.twitter.com'
]
module.exports=domains.map((domain,i)=>({id:i+1,priority:1,action:{type:'block'},condition:{
 urlFilter:'||'+domain+'^',domainType:'thirdParty',excludedResourceTypes:['main_frame']
}}))
