---
layout: note-part
title: Lambda P
description: "Dependent products: types indexed by terms, with precise contexts and conversion."
parent: lambda-cube
part: 5
permalink: /notes/lambda-cube/lambda-p/
field: "logic & foundations"
tags:
  - lambda calculus
  - type theory
  - logic
---

<nav class="note-local-toc" aria-label="On this page">
  <p>On this page</p>
  <ol>
    <li><a href="#transition">1. The dependency that simple arrows cannot express</a></li>
    <li><a href="#syntax">2. Sorts, syntax, and the precise cube vertex</a></li>
    <li><a href="#families">3. Contexts and genuine type families</a></li>
    <li><a href="#rules">4. Dependent formation and typing rules</a></li>
    <li><a href="#derivation">5. A worked dependent derivation</a></li>
    <li><a href="#computation">6. Substitution, beta reduction, and conversion</a></li>
    <li><a href="#predicates">7. Predicates as types: an indexed argument</a></li>
    <li><a href="#boundary">8. What bare lambda P does not include</a></li>
    <li><a href="#metatheory">9. Metatheory and algorithmic questions</a></li>
    <li><a href="#expressiveness">10. Numerical expressiveness needs a convention</a></li>
    <li><a href="#questions">11. Questions</a></li>
  </ol>
</nav>

## 1. The dependency that simple arrows cannot express {#transition}

In [simply typed lambda calculus]({{ '/notes/lambda-cube/simply-typed-lambda-calculus/' | relative_url }}), applying $f:A\to B$ to $a:A$ always returns a term of the **same type** $B$. The result term can depend on $a$, but its result type cannot. Suppose instead that $P$ assigns a type $P\,a$ to each _term_ $a:A$. A function may then promise to return a result in the type selected **by its input**. This changes the formation of types, not just how a programmer writes a function body.

{% capture motivation_definition %}
The dependent function type

$$
\Pi x:A.B(x)
$$

has elements that, given an $a:A$, return a term of $B(a)$. Formally the codomain is a type expression $B$ formed under the assumption $x:A$, and application substitutes the supplied term:

$$
f:\Pi x:A.B(x),\quad a:A
\quad\Longrightarrow\quad
f\,a:B[x:=a].
$$

When $x$ is **not free** in $B$, write $A\to B$ as shorthand for $\Pi x:A.B$; the result type is then independent of the argument.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="1.1" title="A result type indexed by an input" content=motivation_definition %}

The notation $B(x)$ is initially suggestive, not a primitive grammar rule. In §3 we give an actual declaration $P:\Pi x:A.\star$ and derive $P\,x:\star$, making $P\,x$ a **well-formed type**. Without such a family (or an explicitly declared family constant), writing a free-standing $B(x)$ would not justify a typing judgment.

This fifth vertex is $\lambda P$. Its added cube pair is $(\star,\square)$, in addition to the ordinary $(\star,\star)$ rule for functions on terms. It permits **types depending on terms**. It does **not** add the $(\square,\star)$ rule of [System F]({{ '/notes/lambda-cube/lambda-two/' | relative_url }}) for terms abstracting over types, nor the $(\square,\square)$ rule of [weak omega]({{ '/notes/lambda-cube/lambda-weak-omega/' | relative_url }}) for constructors abstracting over types. All the examples below stay inside this two-pair system.

## 2. Sorts, syntax, and the precise cube vertex {#syntax}

To express a type _depending on a term_ without silently importing any other edge, we use the Church-style **pure-type-system** presentation. One grammar describes raw expressions at several levels. Their roles—object, type, family, or sort—come from **derivable judgments**, not from their spelling alone.

{% capture syntax_definition %}
Take a countably infinite supply of variables and just two primitive sort constants, $\star$ and $\square$. Raw pseudo-terms are

$$
M,N,A,B::=x\mid\star\mid\square\mid(M\,N)
       \mid(\lambda x:A.M)\mid(\Pi x:A.B).
$$

The only sort axiom is $\varnothing\vdash\star:\square$; **there is no** axiom typing $\square$. Reduction is beta only. The permitted product pairs are exactly

$$
\mathcal R_{\lambda P}
=\{(\star,\star),(\star,\square)\}.
$$

A raw expression becomes a **type** when $\Gamma\vdash A:\star$, an **object** when both $\Gamma\vdash M:A$ and $\Gamma\vdash A:\star$ hold, and a **family-kind expression** when $\Gamma\vdash K:\square$. These classifications require a legal context $\Gamma$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="2.1" title="Pure lambda P syntax and sorts" content=syntax_definition %}

An expression $\Pi x:A.B$ with $A:\star$ has **sort $\star$** when its codomain satisfies $B:\star$ under $x:A$. This is an object-level dependent function **type**, using $(\star,\star)$. But $\Pi x:A.\star$ has **sort $\square$** because its codomain $\star$ has sort $\square$; this is the family-kind case, using $(\star,\square)$. It can classify a predicate $P$ taking a term of $A$ to a type. We will not call either expression a Sigma type or a built-in datatype.

Application associates left, so $P\,a\,b$ means $(P\,a)\,b$; both lambda and product bind their displayed variable in the expression to the right of the dot. Bound names are alpha-renamable. We will often abbreviate nondependent products $\Pi x:A.B$ by $A\to B$, but only when $x\notin FV(B)$ and the product has a valid sort. Thus a notation resembling an arrow does **not** itself tell us whether it has sort $\star$ or sort $\square$: $A\to B$ and $A\to\star$ live at different levels.

One grammar does not mean **one universe of ordinary values**. Although the pseudo-term $\star$ occurs in a declaration $A:\star$, it is not itself a type of an ordinary term: $\star:\square$. In particular, a claimed term-level polymorphic function $\lambda X:\star.M$ would require a product with domain $\star$ of sort $\square$ and codomain of sort $\star$—the absent pair $(\square,\star)$. Merely writing the lambda does not legalize it.

## 3. Contexts and genuine type families {#families}

A context is not an unordered bag of assumptions. Every declaration's annotation must be checked **before** its variable is introduced. This matters when an annotation itself contains an earlier variable or a computation that has to be compared by conversion.

{% capture context_definition %}
A context is a finite list $\Gamma=(x\_1:A\_1,\ldots,x\_n:A\_n)$ of distinct variables. It is **legal** when it is built inductively: $\varnothing$ is legal, and $\Gamma,x:A$ is legal if $\Gamma$ is legal, $x$ is fresh for $\Gamma$, and $\Gamma\vdash A:s$ for some $s\in\{\star,\square\}$. A judgment $\Gamma\vdash M:A$ is meaningful only in a legal context. Bound variables can be alpha-renamed to satisfy freshness conditions.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="3.1" title="Ordered, well-formed contexts" content=context_definition %}

The **first** declaration $A:\star$ is valid because $\varnothing\vdash\star:\square$. Under $A:\star$, the expression $A$ is a type, so the context can be extended by $x:A$. More interestingly, weakening gives $A:\star,x:A\vdash\star:\square$. Now the **family-kind** product is derivable using $(\star,\square)$:

$$
\frac{A:\star\vdash A:\star\qquad
      A:\star,x:A\vdash\star:\square}
     {A:\star\vdash\Pi x:A.\star:\square}.
$$

Consequently the context $\Gamma\_0=(A:\star,P:\Pi x:A.\star)$ is legal: the annotation on $P$ was formed _before_ declaring $P$. The shorthand $P:A\to\star$ is harmless **only if** that arrow is read as this sort-$\square$ product, not as an ordinary function type from $A$ to a runtime value called $\star$.

{% capture family_definition %}
In $\Gamma\_0,x:A$, the application rule gives

$$
\frac{\Gamma_0,x:A\vdash P:\Pi z:A.\star\qquad
      \Gamma_0,x:A\vdash x:A}
     {\Gamma_0,x:A\vdash P\,x:\star}.
$$

The bound name $z$ is chosen fresh; $\star[z:=x]=\star$. Thus $P\,x$ is a genuine **type indexed by the term $x$**, and $\Gamma\_0,x:A,p:P\,x$ is a legal extension. Also $\Gamma\_0\vdash\lambda z:A.P\,z:\Pi z:A.\star$ by the $(\star,\square)$ abstraction rule.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="3.2" title="A well-formed predicate family" content=family_definition %}

The family abstraction in the last line returns a **type** when supplied a term; it is not a closed polymorphic program over all types. $A$ and $P$ remain free declarations in $\Gamma\_0$. An open context can support a uniform reasoning pattern without thereby providing a closed constant of type $A$, a closed natural-number type, or a proof that $P\,x$ is inhabited.

## 4. Dependent formation and typing rules {#rules}

Every rule below is for **legal** contexts and capture-free bound names. We retain the sort premise where it matters instead of relying on an informal assertion that the codomain “looks like a type.” The axiom and context rules first make the two distinct sorts usable.

{% capture structural_rules %}
For $s\in\{\star,\square\}$, the sort, variable, and weakening rules are

$$
\frac{}{\varnothing\vdash\star:\square}\;(\mathrm{sort})
\qquad
\frac{\Gamma\vdash A:s}
     {\Gamma,x:A\vdash x:A}\;(\mathrm{var}),
$$

$$
\frac{\Gamma\vdash M:B\qquad\Gamma\vdash A:s}
     {\Gamma,x:A\vdash M:B}\;(\mathrm{weak}),
\qquad x\notin\operatorname{dom}(\Gamma).
$$

The sort axiom extends to a legal context by weakening. An extension carries a **new name**; it does not overwrite an existing declaration.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="4.1" title="Sort, variable, and weakening rules" content=structural_rules %}

{% capture product_rule %}
The formation rule for a product is

$$
\frac{\Gamma\vdash A:s_1\qquad
      \Gamma,x:A\vdash B:s_2}
     {\Gamma\vdash\Pi x:A.B:s_2}
\;(\Pi),
\quad(s_1,s_2)\in\mathcal R_{\lambda P}.
$$

Hence $s\_1$ **must be $\star$**. Codomain sort $\star$ forms a type by $(\star,\star)$; codomain sort $\square$ forms a family-kind expression by $(\star,\square)$. No formation rule with a domain of sort $\square$ is available.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="4.2" title="Two legitimate sorts of product" content=product_rule %}

{% capture typing_rules %}
Abstraction introduces a product already known to be well sorted; application **instantiates its codomain**:

$$
\frac{\Gamma,x:A\vdash M:B\qquad
      \Gamma\vdash\Pi x:A.B:s}
     {\Gamma\vdash\lambda x:A.M:\Pi x:A.B}
\;(\lambda),
$$

$$
\frac{\Gamma\vdash F:\Pi x:A.B\qquad
      \Gamma\vdash a:A}
     {\Gamma\vdash F\,a:B[x:=a]}
\;(\mathrm{app}).
$$

The result may be a type when $F$ is a family of sort $\square$, or an object when $F$ is a dependent function of sort $\star$. The _same_ application syntax is sorted by the judgment; it does not insert an unlisted rule pair.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="4.3" title="Abstraction and dependent application" content=typing_rules %}

There is also a **conversion** rule in §6; it checks equality of types by beta conversion before assigning an alternative type. The formal rules do not introduce a primitive equality type. For example, $P\,a$ being a well-formed type says nothing about a proof of equality between $a$ and another term $b$.

## 5. A worked dependent derivation {#derivation}

We now use the legal context $\Gamma\_0=(A:\star,P:\Pi z:A.\star)$ from §3. Choose fresh $x,p$ not in $\operatorname{dom}(\Gamma\_0)$ and alpha-rename the family binder $z$ if necessary. The goal is the **dependent identity-like function**

$$
\Gamma_0\vdash
\lambda x:A.\lambda p:P\,x.p
:\Pi x:A.\bigl(P\,x\to P\,x\bigr).
$$

This is not a closed identity at every type: it is a term depending on the **external** family $P$, and its output type changes when the argument $x$ changes. The inner function is an ordinary identity **at the particular type** $P\,x$.

{% capture derivation_lemma %}
Under $\Gamma\_0,x:A$, family application yields $P\,x:\star$. The inner context extension and variable rule give

$$
\Gamma_0,x:A,p:P\,x\vdash p:P\,x.
$$

Since $P\,x:\star$ also holds after adding $p$, the $(\star,\star)$ product rule yields

$$
\Gamma_0,x:A\vdash
\Pi p:P\,x.P\,x:\star.
$$

Abstraction then gives

$$
\Gamma_0,x:A\vdash
\lambda p:P\,x.p:\Pi p:P\,x.P\,x.
$$

The second product has codomain sort $\star$ under $x:A$, so one more abstraction concludes

$$
\Gamma_0\vdash
\lambda x:A.\lambda p:P\,x.p
:\Pi x:A.\Pi p:P\,x.P\,x.
$$

The inner product abbreviates $P\,x\to P\,x$ because $p$ is not free in its codomain. Every fresh extension and every product sort is accounted for.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="5.1" title="Derivation of the indexed identity" content=derivation_lemma %}

Extend the context by a fresh **assumption** $a:A$; the bare context $\Gamma\_0$ need not contain any inhabitant of $A$. Application of the **outer** lambda substitutes this $a$ into the type as well as into the body:

$$
\Gamma_0,a:A\vdash
(\lambda x:A.\lambda p:P\,x.p)\,a
:\Pi p:P\,a.P\,a.
$$

In the further legal context $\Gamma\_0,a:A,q:P\,a$, a second application gives $(\lambda x:A.\lambda p:P\,x.p)\,a\,q:P\,a$, which reduces to $q$. The type after the first application is **$P\,a\to P\,a$**, not $P\,x\to P\,x$ with a now-unbound $x$; this distinction is the point of dependent application.

Notice the separation of two events: the derivation makes the application _legal_ and determines its type by substitution; beta reduction computes its _resulting term_. Neither requires choosing a specific mathematical model of $A$ or of the family $P$.

## 6. Substitution, beta reduction, and conversion {#computation}

Because a bound variable may occur inside a **type**, substitution must traverse annotations and product codomains as well as term bodies. Its definition is capture-avoiding at both levels. The same variable $x$ must be replaced consistently in $P\,x$ whether that occurrence appears as a type annotation or in the type of the whole function.

{% capture substitution_definition %}
$M[x:=a]$ replaces free occurrences of $x$ by $a$ throughout a pseudo-term $M$, including under well-scoped annotations, applications, and dependent products. A binder $\lambda x:A.M$ or $\Pi x:A.B$ blocks substitution for its own $x$ in its body; a different binder $y$ is first alpha-renamed if $y\in FV(a)$. For example, with $y\in FV(a)$ and $z$ fresh,

$$
(\Pi y:C.P\,x)[x:=a]
=_\alpha\Pi z:C[x:=a].P\,a.
$$

The domain $C$ lies **outside** the scope of its product binder, so substitution acts there too. The displayed equality assumes the occurrences of $y$ in the codomain are absent; when present, they are renamed to $z$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="6.1" title="Substitution crosses the type boundary" content=substitution_definition %}

The example's $y$ may be free in $a$ even when $P\,x$ does not itself mention $y$: fresh renaming is a safe convention; it is indispensable when the product's codomain does mention its binder. We make **no** rule that compares arbitrary mathematical functions extensionally or identifies two index terms merely because they might have the same value in a chosen model.

{% capture beta_definition %}
The root beta step for any _legal_ lambda application is

$$
(\lambda x:A.M)\,a\to_{\beta}M[x:=a].
$$

The least compatible relation also reduces within an application, under a lambda, **inside type annotations**, and inside the domain or codomain of a product. Its finite reflexive transitive closure is $\to\_{\beta}^{\*}$; $=\_{\beta}$ is the equivalence relation generated by beta steps. There is no eta, delta unfolding of named definitions, or primitive computation rule for an inductive eliminator in this **pure** calculus.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="6.2" title="Full beta reduction at all levels" content=beta_definition %}

Type-family beta is visible without introducing a runtime datatype. In the legal context $\Gamma\_0,a:A$, define $Q\equiv\lambda z:A.P\,z:\Pi z:A.\star$ as a **metalinguistic abbreviation** for that expression. Then

$$
Q\,a
=(\lambda z:A.P\,z)\,a
\to_{\beta}P\,a.
$$

Thus $Q\,a$ and $P\,a$ are convertible _types_. The expression $P\,((\lambda z:A.z)\,a)$ also beta-reduces **inside the index** to $P\,a$. Both conversions may matter while checking an object whose type is indexed by a computed term. They do **not** say that $P\,u=\_{\beta}P\,v$ for arbitrary $u,v:A$ with no beta conversion between them.

{% capture conversion_rule %}
If an object or family has already received a type $B$, it may receive a **well-sorted beta-convertible** type $B'$:

$$
\frac{\Gamma\vdash M:B\qquad
      \Gamma\vdash B':s\qquad B=_{\beta}B'}
     {\Gamma\vdash M:B'}\;(\mathrm{conv}),
\qquad s\in\{\star,\square\}.
$$

The second premise prevents an ill-formed expression from entering a derivation merely because its printed text resembles a convertible type. Conversion changes the judgment, not the term $M$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="6.3" title="Definitional conversion in typing" content=conversion_rule %}

Consider $q:P\,a$ in $\Gamma\_0,a:A,q:P\,a$. Since $Q\,a=\_{\beta}P\,a$ and $Q\,a:\star$, conversion also assigns $q:Q\,a$. This is **definitional equality**, justified by a finite computation in the formal syntax. It is not a proof of a separate, general identity proposition. The latter would require an explicitly introduced equality type and its rules.

## 7. Predicates as types: an indexed argument {#predicates}

Read $A:\star$ as a domain of possible indices and $P:\Pi x:A.\star$ as a _predicate family_. Under a propositions-as-types interpretation, a term $q:P\,a$ is evidence of $P(a)$; a term of $\Pi x:A.P\,x$ supplies evidence at **every input** $x:A$. This is a useful interpretation of the judgments, not an extra typing rule asserting that every $P\,a$ has an inhabitant.

{% capture forall_definition %}
For a declared family $P:\Pi x:A.\star$, the type

$$
\Pi x:A.P\,x:\star
$$

uses $(\star,\star)$: under $x:A$, $P\,x:\star$. It may be read as a dependent function type or, under Curry–Howard, as universal quantification over **terms of $A$**. It is **not** $\forall X.\,T$ over all types $X$, which would use the missing $(\square,\star)$ pair.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="7.1" title="Dependent universal quantification" content=forall_definition %}

A second worked example shows how an index is used _twice_ while the result type tracks it. Start from the legal context

$$
\Gamma_R=(A:\star,
 R:\Pi u:A.\Pi v:A.\star).
$$

The family declaration is legal by **two** successive uses of $(\star,\square)$: first $\Pi v:A.\star:\square$, then $\Pi u:A.\Pi v:A.\star:\square$. For $x,y:A$, successive applications derive $R\,x\,y:\star$. Now define

$$
T:=\Pi x:A.\Pi y:A.R\,x\,y,
\qquad
D:=\Pi x:A.R\,x\,x.
$$

Both $T$ and $D$ have sort $\star$, by the **other** pair $(\star,\star)$. The type $T$ describes evidence for every ordered pair; $D$ asks only for diagonal instances.

{% capture diagonal_lemma %}
The term

$$
\mathsf{diag}:=
\lambda h:T.\lambda x:A.h\,x\,x
$$

has type $T\to D$ in $\Gamma\_R$. Under $h:T,x:A$, the first application has type $\Pi y:A.R\,x\,y$ because $x$ replaces the first binder's index. The second application has type $R\,x\,x$ because the **same** $x$ replaces the second index. Abstraction over $x$ then gives $D$, and abstraction over $h$ gives the nondependent outer arrow $T\to D$. This is a derivation of an indexed transformation, not an assumed constant for diagonalization.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="7.2" title="From two indices to one diagonal" content=diagonal_lemma %}

The distinction between the two product sorts is doing real work: $R$ inhabits a _kind_ of predicates, whereas $T,D$ are **types** of evidence. A proof term for $T$ cannot be obtained from the fact that $R$ is a legal family; the displayed $\mathsf{diag}$ instead transforms an _assumed_ proof of $T$ into one of $D$.

## 8. What bare lambda P does not include {#boundary}

A dependent product is powerful but it is **one** constructor governed by two sort pairs. Modern dependent-language examples often silently add constants, datatypes, eliminators, an equality theory, and universe machinery. We must not attribute those extras to the bare vertex.

{% capture scope_definition %}
Pure $\lambda P$ here has just $\star:\square$, the two product rules, lambda/application, and beta conversion. It does **not** primitively contain dependent sums $\Sigma$, pairs and projections, equality or identity types, quotients, inductive natural numbers or vectors, an induction principle, general recursion, a bottom or unit constant, or an object-level type quantifier $\Pi X:\star.B$ of sort $\star$. The last form would require $(\square,\star)$; a higher-kinded type operator abstracting over $X:\star$ would require $(\square,\square)$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="8.1" title="A boundary, not a standard-library inventory" content=scope_definition %}

A dependent pair $\Sigma x:A.B(x)$ would package both an index and an element at that index. The product $\Pi x:A.B(x)$ instead asks for a function returning an element **for every** index; it cannot be substituted for a primitive Sigma and silently supply first and second projections. Similarly, $P\,a$ being a type does not imply a built-in proof that $a$ equals another term or a way to rewrite along a _propositional_ equality.

For a **conditional index illustration**, extend the signature **outside the pure calculus** with declarations $N:\star$, $z:N$, $s:N\to N$, and $V:\Pi n:N.\star$. The expression $V\,(s\,z)$ is then a well-formed type: $s\,z:N$ by ordinary application, and $V\,(s\,z):\star$ by family application. This is a schematic indexed family, not a built-in vector datatype. We have **not** supplied constructors for $V$, equations making $z,s$ the natural numbers, or induction to compute with its indices. Calling it $\mathsf{Vec}$ would be misleading without those additional declarations and eliminators.

An external signature can also postulate arbitrary statements. Doing so changes what is _available_ and may change metatheoretic assumptions if new reduction rules are added; it is not a theorem that bare $\lambda P$ generates those inhabitants. In particular, a generic recursion combinator would conflict with the strong-normalization result for legal pure terms if it provided divergent computation by beta alone. We keep the **pure** rules and optional example assumptions separate in every claim below.

## 9. Metatheory and algorithmic questions {#metatheory}

We state the following as **proof-free results** for the _pure_ Church-style $\lambda P$ specified in §2–§6. The relation is **full beta** on legal pseudo-terms, including subterms inside types; it is not a call-by-value strategy or beta-eta conversion. An assumed constant with a new rewrite rule would require its own metatheoretic check.

{% capture substitution_lemma %}
If $\Gamma,x:A,\Delta\vdash M:B$ and $\Gamma\vdash a:A$, then, after capture-avoiding substitution and fresh renaming,

$$
\Gamma,\Delta[x:=a]\vdash
M[x:=a]:B[x:=a].
$$

The **tail of the context**, the term, and its type all change. In particular, if $\Delta$ contains $p:P\,x$, its substituted declaration is $p:P\,a$. The premises require all contexts and types to be legal.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="9.1" title="Dependent substitution" content=substitution_lemma %}

{% capture confluence_theorem %}
Beta reduction on the raw pseudo-term grammar is confluent up to alpha-renaming: if $M\to\_{\beta}^{\*}N\_1$ and $M\to\_{\beta}^{\*}N\_2$, the two reducts admit a common finite reduct. Hence two beta-normal forms of one convertible expression agree up to alpha. This theorem concerns beta reduction **as a relation**; it does not say a chosen evaluator reaches normal form in a fixed number of steps.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="9.2" title="Confluence of full beta" content=confluence_theorem %}

{% capture preservation_theorem %}
If $\Gamma\vdash M:A$ and $M\to\_{\beta}^{\*}N$, then $\Gamma\vdash N:A$; this is **subject reduction** for the pure system, including reductions inside annotated subexpressions. If $\Gamma\vdash M:A$ then **both $M$ and $A$ are strongly normalizing**: no infinite full-beta sequence begins at either. No proof is given here.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="9.3" title="Subject reduction and strong normalization" content=preservation_theorem %}

{% capture uniqueness_theorem %}
If $\Gamma\vdash M:A$ and $\Gamma\vdash M:B$, then $A=\_{\beta}B$. Literal equality of the printed types is too strong because the conversion rule can assign both $Q\,a$ and $P\,a$ to an expression when $Q\,a\to\_{\beta}P\,a$.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="9.4" title="Uniqueness only modulo conversion" content=uniqueness_theorem %}

{% capture checking_theorem %}
Given a **legal context**, an explicitly annotated pseudo-term $M$, and a proposed well-sorted type $A$, checking $\Gamma\vdash M:A$ in this pure system is decidable. Syntax-directed synthesis for these **annotated inputs** can likewise compute a type up to beta conversion or report failure. At applications it normalizes the inferred function type to expose a $\Pi$ and checks the argument's type; at conversion it compares beta-normal forms modulo alpha. This result is not a claim that arbitrary unannotated term inference or open-ended type inhabitation is decided by the same algorithm.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="9.5" title="Decidable checking with annotations" content=checking_theorem %}

The logical dependencies are important. **Confluence** gives uniqueness of normal forms when they exist; **strong normalization of legal expressions** guarantees they exist and normalization terminates on checked inputs. Together they make definitional beta equality decidable for well-typed expressions. They do not decide whether some not-yet-given term inhabits an arbitrary type, nor whether two distinct normal index terms are **propositionally** equal in a future language with an identity type. A normalizer may be very slow even when termination is proved.

## 10. Numerical expressiveness needs a convention {#expressiveness}

Dependency lets a **type** inspect a term index _syntactically_; that alone does not provide a built-in natural-number eliminator or allow a numeral to be used at every type. A statement that “$\lambda P$ represents exactly some class of numerical functions” is therefore meaningless until it fixes a base, a numeral encoding, the uniform input/output type, and the equality used to compare results.

{% capture numeral_definition %}
Conditionally assume a single external base declaration $o:\star$ and no new term constants or computation rules. The familiar **fixed-base** Church type and numerals are

$$
\mathsf N_o:=(o\to o)\to o\to o:\star,
\qquad
\overline n^{\,o}:=
\lambda f:o\to o.\lambda x:o.f^n(x):\mathsf N_o.
$$

For a fixed arity $k\geq1$, one possible uniform representation convention asks for a term with **no free object variables** in the context $o:\star$,

$$
o:\star\vdash F:
\underbrace{\mathsf N_o\to\cdots\to\mathsf N_o}_{k\text{ inputs}}
\to\mathsf N_o,
$$

such that, for every input tuple,

$$
F\,\overline{n_1}^{\,o}\cdots\overline{n_k}^{\,o}
=_{\beta}\overline{f(n_1,\ldots,n_k)}^{\,o}.
$$

An alternative convention could allow added family declarations or a different output type; it would be a **different question**.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="10.1" title="A qualified fixed-base representation" content=numeral_definition %}

The notation $o:\star$ is an **assumption in a context**, not a closed primitive $\mathsf{Nat}$ type of the empty pure calculus. With only this atomic parameter and the **arrow-only fragment** of terms, the examples and fixed-base extended-polynomial characterization from Part 2 apply. We do **not** infer from that restricted fragment an exact class for every legal $\lambda P$ term involving arbitrary dependent family contexts or changed encodings. To claim a larger or identical numerical class for such a setting requires an independently stated representation theorem with all those hypotheses.

The [System F]({{ '/notes/lambda-cube/lambda-two/' | relative_url }}) numeral has type $\forall X.(X\to X)\to X\to X$ and can be **internally** instantiated at several types. That type and the necessary $(\square,\star)$ rule are absent here. Likewise a family $V:\Pi n:N.\star$ from §8 indexes types by terms, but adds neither a closed, internally polymorphic numeral nor primitive recursion. Strong normalization prevents a legal pure program from diverging as the output of a partial numerical function; it does not by itself identify all total functions representable under every conceivable external signature.

## 11. Questions {#questions}

These questions are **deliberately unanswered**. Each asks where a proposed argument depends on a precise sort, context, equality, or extension rule.

- When constructing $\Gamma\_0=(A:\star,P:\Pi x:A.\star)$, which premise would fail if $P$ were declared **before** $A$? Why is the family-kind product sorted by $\square$ while $\Pi x:A.P\,x$ is sorted by $\star$?
- In a derivation of $\Gamma\vdash F\,a:B[x:=a]$, which free variables must be protected by alpha-renaming when $a$ is open? What must happen to declarations **after** $x:A$ in the context when substituting for $x$?
- If $Q\equiv\lambda z:A.P\,z$, what exact beta paths justify assigning a term of type $P\,a$ the type $Q\,a$? Would the same conversion rule identify $P\,u$ with $P\,v$ when $u$ and $v$ are distinct beta-normal indices?
- The diagonal term uses one variable $x$ twice at the object level. Which product-formation step makes $R\,x\,x$ a **type**? Why does the legal family $R$ alone not imply that either $T$ or $D$ is inhabited?
- If an equality type, natural-number induction, or a vector family were added, which exact new formation and computation rules would need fresh subject-reduction and normalization arguments? What could not be concluded from the pure theorem boxes without those arguments?
- How does checking an **annotated candidate** differ from searching for an inhabitant of $\Pi x:A.P\,x$? Why does a terminating beta-normalization procedure for legal candidates not by itself solve the search problem?
- In a numerical comparison with $\lambda2$ or $\lambda\underline{\omega}$, what changes when the base type, encoding, input/output types, or beta-versus-beta-eta equality changes? Which internal instantiation is required by the System F pair-iteration argument but absent from bare $\lambda P$?
