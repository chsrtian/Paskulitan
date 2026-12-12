package com.paskulitan.app

import android.os.SystemClock
import android.util.Log
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.*
import com.facebook.react.uimanager.ViewManager
import java.net.*
import java.security.SecureRandom
import java.util.concurrent.*
import kotlin.concurrent.thread

class DisplayPackage : ReactPackage {
    override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> = listOf(Display(context))
    override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}

private fun localAddress(): Inet4Address? {
    return NetworkInterface.getNetworkInterfaces().toList()
        .filter { it.isUp && it.name.matches(Regex("(wlan|ap|swlan|softap|eth)[0-9]+")) }
        .flatMap { it.inetAddresses.toList() }
        .filterIsInstance<Inet4Address>().firstOrNull { it.isSiteLocalAddress }
}

private class Show(val ip: InetAddress, val html: String) {
    val socket = ServerSocket(0, 8, ip)
    val url = "http://${ip.hostAddress}:${socket.localPort}"
    private val random = SecureRandom()
    val secret = ByteArray(24).also { random.nextBytes(it) }.joinToString("") { "%02x".format(it) }
    val pin = (100000 + random.nextInt(900000)).toString()
    private val clients = mutableMapOf<String, Long>()
    private val workers = ThreadPoolExecutor(2, 3, 5L, TimeUnit.SECONDS, ArrayBlockingQueue<Runnable>(6))
    private var window = 0L
    private var failures = 0
    private var revision = 0L
    private var state = "{}"
    @Synchronized fun update(json: String) {
        if (json != state) { state = json; revision++ }
    }
    @Synchronized fun count():Int {
        clients.entries.removeAll { SystemClock.elapsedRealtime() - it.value > 3500 }
        return clients.size
    }
    @Synchronized private fun pair(code:String):Boolean {
        val now=SystemClock.elapsedRealtime()
        if(now-window>60000){window=now; failures=0}
        if(failures>=8) return false
        if(code==pin) return true
        failures++
        return false
    }
    @Synchronized private fun snapshot(id:String, last:String?):String? {
        if (socket.isClosed || (count()>=6 && !clients.containsKey(id))) return null
        clients[id]=SystemClock.elapsedRealtime()
        val delta=if(last==revision.toString()) "" else ",\"view\":$state"
        return "{\"seq\":$revision,\"now\":${System.currentTimeMillis()}$delta}"
    }
    fun serve(){
        thread(name="Paskulitan-display",isDaemon=true){
            try {
                while (!socket.isClosed) {
                    val client=socket.accept()
                    try { workers.execute { client.use { runCatching { handle(it) } } } }
                    catch (_:RejectedExecutionException) { client.close() }
                }
            } catch (_:Exception) { close() }
        }
    }
    fun close(){runCatching{socket.close()};workers.shutdownNow()}
    private fun handle(client:Socket) {
        val peer=client.inetAddress
        if(!peer.isSiteLocalAddress && !peer.isLoopbackAddress)return
        client.soTimeout=1600
        val input=client.getInputStream().buffered()
        val header=StringBuilder()
        val started=SystemClock.elapsedRealtime()
        while(header.length<4096 && SystemClock.elapsedRealtime()-started<1800) {
            val ch=input.read()
            if(ch<0)return
            header.append(ch.toChar())
            if(ch==10 && header.endsWith("\r\n\r\n"))break
        }
        if(!header.endsWith("\r\n\r\n"))return
        val rows=header.toString().split("\r\n")
        fun field(name:String)=rows.firstOrNull{it.startsWith("$name:",true)}?.substringAfter(':')?.trim()
        fun send(code:String, data:String="",type:String="application/json"){
            val bytes=data.toByteArray()
            val head=listOf("HTTP/1.1 $code","Content-Length: ${bytes.size}","Content-Type: $type; charset=utf-8",
                "Cache-Control: no-store","X-Content-Type-Options: nosniff","Referrer-Policy: no-referrer",
                "Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
                "Connection: close","","").joinToString("\r\n")
            client.getOutputStream().apply{write(head.toByteArray());write(bytes);flush()}
        }
        if(socket.isClosed || field("Host")!=url.removePrefix("http://") || (field("Origin")?:url)!=url)return send("403 Forbidden")
        when(rows.first()){
            "GET / HTTP/1.1" -> send("200 OK",html,"text/html")
            "GET /pair HTTP/1.1" -> if(pair(field("X-Pin")?:""))send("200 OK","{\"key\":\"$secret\"}") else send("403 Forbidden")
            "GET /state HTTP/1.1" -> {
                val id=field("X-Receiver")?:""
                if(field("Authorization")!="Bearer $secret" || !id.matches(Regex("[a-zA-Z0-9-]{8,48}")))return send("403 Forbidden")
                val body=snapshot(id,field("X-Revision"))?:return send("429 Busy")
                send("200 OK",body)
            }
            else -> send("404 Not Found")
        }
    }
}

class Display(private val context: ReactApplicationContext): ReactContextBaseJavaModule(context), LifecycleEventListener {
    init {context.addLifecycleEventListener(this)}
    override fun getName()="PaskulitanDisplay"
    private var session:Show?=null
    @ReactMethod fun trace(message:String){Log.i("PaskulitanAudio",message.take(96))}
    @ReactMethod @Synchronized fun start(html:String, usb:Boolean, promise:Promise){
        stop()
        try {
            val address=if(usb) InetAddress.getByName("127.0.0.1") else localAddress()
            if(address==null){promise.reject("NETWORK","Wi-Fi");return}
            val show=Show(address, html)
            session=show
            show.serve()
            promise.resolve(Arguments.createMap().apply{
                putString("url",show.url);putString("secret",show.secret);putString("pin",show.pin)
            })
        } catch(_:Exception){stop();promise.reject("PERMISSION","Unavailable")}
    }
    @ReactMethod @Synchronized fun publish(json:String){session?.update(json)}
    @ReactMethod @Synchronized fun status(promise:Promise){
        val s=session
        if(s!=null && (s.socket.isClosed || (!s.ip.isLoopbackAddress && runCatching{localAddress()}.getOrNull()!=s.ip)))stop()
        promise.resolve(session?.count()?:-1)
    }
    @ReactMethod @Synchronized fun stop(){session?.close();session=null}
    override fun onHostPause(){stop()}
    override fun onHostResume(){}
    override fun onHostDestroy(){stop()}
    override fun invalidate(){stop();context.removeLifecycleEventListener(this);super.invalidate()}
}
