<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Benemax: camada de tradução pt-BR + fonte Outfit, aplicada na resposta.
 * Não altera nenhuma tela do Coolify original (sem conflito em atualizações).
 * Dicionário: lang/benemax-ptbr.json (frase exata em inglês => português).
 */
class TraducaoPtBr
{
    private static ?array $dic = null;

    private static function dic(): array
    {
        if (self::$dic === null) {
            $f = base_path("lang/benemax-ptbr.json");
            self::$dic = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
        }
        return self::$dic;
    }

    public static function traduzHtml(string $h): string
    {
        $d = self::dic();
        if (! $d || $h === "") {
            return $h;
        }
        $prot = [];
        $h = preg_replace_callback("#<(script|style|pre|code|textarea)\b[^>]*>.*?</\\1>#si", function ($m) use (&$prot) {
            $k = "\x01BMX".count($prot)."\x01";
            $prot[$k] = $m[0];
            return $k;
        }, $h) ?? $h;
        $h = preg_replace_callback("/>([^<>]+)</u", function ($m) use ($d) {
            $t = $m[1];
            $n = html_entity_decode(preg_replace("/\s+/u", " ", trim($t)), ENT_QUOTES | ENT_HTML5, "UTF-8");
            if ($n === "") {
                return $m[0];
            }
            $nb = str_replace("Coolify", "BenemaxADM", $n);
            if (! isset($d[$n]) && isset($d[$nb])) {
                $n = $nb;
            }
            if (! isset($d[$n])) {
                return str_contains($t, "Coolify") ? ">".str_replace("Coolify", "BenemaxADM", $t)."<" : $m[0];
            }
            $ini = substr($t, 0, strlen($t) - strlen(ltrim($t)));
            $fim = substr($t, strlen(rtrim($t)));
            return ">".$ini.htmlspecialchars(str_replace("Coolify", "BenemaxADM", $d[$n]), ENT_NOQUOTES, "UTF-8", false).$fim."<";
        }, $h) ?? $h;
        $h = preg_replace_callback("/\b(placeholder|title|aria-label)=\"([^\"]+)\"/u", function ($m) use ($d) {
            $n = html_entity_decode(trim($m[2]), ENT_QUOTES | ENT_HTML5, "UTF-8");
            $v = $d[$n] ?? $d[str_replace("Coolify", "BenemaxADM", $n)] ?? str_replace("Coolify", "BenemaxADM", $m[2]);
            return $m[1]."=\"".htmlspecialchars($v, ENT_QUOTES, "UTF-8", false)."\"";
        }, $h) ?? $h;
        $h = preg_replace_callback("/<meta\b[^>]*>/i", function ($m) {
            $t = str_replace("Coolify: An open-source & self-hostable Heroku / Netlify / Vercel alternative", "BenemaxADM: painel de servidores da Benemax", $m[0]);
            return str_replace("Coolify", "BenemaxADM", $t);
        }, $h) ?? $h;
        return $prot ? strtr($h, $prot) : $h;
    }

    public function handle(Request $request, Closure $next)
    {
        $res = $next($request);
        try {
            if ($res instanceof \Symfony\Component\HttpFoundation\StreamedResponse
                || $res instanceof \Symfony\Component\HttpFoundation\BinaryFileResponse) {
                return $res;
            }
            $ct = (string) $res->headers->get("Content-Type", "");
            $c = $res->getContent();
            if (! is_string($c) || $c === "") {
                return $res;
            }
            if (str_contains($ct, "text/html")) {
                $c = self::traduzHtml($c);
                $fonte = "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\"><link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin><link href=\"https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap\" rel=\"stylesheet\"><style>html,body,button,input,select,textarea,h1,h2,h3,h4,h5,h6,p,span,a,div,label,td,th{font-family:\"Outfit\",ui-sans-serif,system-ui,sans-serif}code,pre,kbd,samp,.font-mono,.font-mono *,.xterm,.xterm *,.cm-editor,.cm-editor *,.monaco-editor,.monaco-editor *{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace!important}</style>";
                $ver = @filemtime(public_path("benemax-ptbr.json")) ?: 1;
                $fonte .= "<script src=\"/benemax-i18n.js?v=".$ver."\" data-v=\"".$ver."\"></script>";
                $c = preg_replace("#</head>#i", $fonte."</head>", $c, 1) ?? $c;
                $c = preg_replace("/<html([^>]*?)lang=\"en\"/i", "<html$1lang=\"pt-BR\"", $c, 1) ?? $c;
                $res->setContent($c);
            } elseif (str_contains($ct, "application/json") && $request->is("livewire*")) {
                $j = json_decode($c, true);
                if (is_array($j)) {
                    array_walk_recursive($j, function (&$v, $k) {
                        if ($k === "html" && is_string($v)) {
                            $v = self::traduzHtml($v);
                        }
                    });
                    $res->setContent(json_encode($j, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
                }
            }
        } catch (\Throwable $e) {
            // nunca quebrar o painel por causa da tradução
        }
        return $res;
    }
}
